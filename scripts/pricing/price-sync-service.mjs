// Centralized Amazon US Pricing Synchronization & Stale-Price Protection Service
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  PRICING_POLICY,
  getMarketplaceConfig,
  buildMarketplaceProductUrl,
  formatVerifiedPrice,
} from "./marketplace-config.mjs";
import { PaapiClient, normalizePaapiItem, sanitizeErrorMessage } from "./paapi-client.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");

export const DEFAULT_PRODUCTS_PATH = path.join(ROOT, "data", "products.json");
export const DEFAULT_PRICING_STATE_PATH = path.join(ROOT, "data", "pricing-state.json");

export function createInitialPricingState(marketplaceCode = "US") {
  const mp = getMarketplaceConfig(marketplaceCode);
  return {
    schemaVersion: 1,
    marketplace: mp.code,
    currency: mp.currency,
    partnerTag: mp.partnerTag,
    provider: "amazon-paapi-5.0",
    operationalStatus: "blocked_by_api_access", // operational | degraded | blocked_by_api_access
    config: {
      syncIntervalHours: Number(process.env.PRICING_SYNC_INTERVAL_HOURS || PRICING_POLICY.DEFAULT_SYNC_INTERVAL_HOURS),
      maxPriceAgeHours: Number(process.env.PRICING_MAX_AGE_HOURS || PRICING_POLICY.MAX_PRICE_AGE_HOURS),
    },
    lastAttemptAt: null,
    lastSuccessfulSyncAt: null,
    lastError: null,
    products: {},
    recentErrors: [],
  };
}

export function loadPricingState(statePath = DEFAULT_PRICING_STATE_PATH) {
  if (!fs.existsSync(statePath)) {
    return createInitialPricingState();
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(statePath, "utf8"));
    return { ...createInitialPricingState(parsed.marketplace), ...parsed };
  } catch {
    return createInitialPricingState();
  }
}

export function savePricingState(state, statePath = DEFAULT_PRICING_STATE_PATH) {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");
}

export function isPriceStale(record, nowMs = Date.now(), maxAgeHours = PRICING_POLICY.MAX_PRICE_AGE_HOURS) {
  if (!record || !record.lastVerifiedAt) return true;
  const verifiedMs = Date.parse(record.lastVerifiedAt);
  if (!Number.isFinite(verifiedMs)) return true;
  const ageHours = (nowMs - verifiedMs) / (1000 * 60 * 60);
  return ageHours > maxAgeHours;
}

/**
 * Evaluates a product's effective display pricing state for storefront rendering.
 * Enforces strict stale-price protection: never displays unverified, non-USD, or expired prices.
 */
export function resolveProductPricingView(product, pricingState, nowMs = Date.now()) {
  const mp = getMarketplaceConfig(pricingState?.marketplace || "US");
  const maxAgeHours = pricingState?.config?.maxPriceAgeHours || PRICING_POLICY.MAX_PRICE_AGE_HOURS;
  const rec = pricingState?.products?.[product.asin] || null;
  const affiliateUrl = buildMarketplaceProductUrl(product.asin, mp.code);

  if (!rec || rec.status !== "verified" || typeof rec.currentPrice !== "number") {
    return {
      status: rec?.status || "unverified",
      isVerified: false,
      marketplace: mp.code,
      currency: mp.currency,
      currentPrice: null,
      formattedPrice: null,
      listPrice: null,
      formattedListPrice: null,
      verifiedDiscountPercent: null,
      availability: rec?.availability || null,
      lastVerifiedAt: rec?.lastVerifiedAt || null,
      fallbackLabel: PRICING_POLICY.FALLBACK_PRICE_LABEL,
      affiliateUrl,
      apiImageUrl: null,
    };
  }

  if (rec.currency !== mp.currency || isPriceStale(rec, nowMs, maxAgeHours)) {
    return {
      status: "stale",
      isVerified: false,
      marketplace: mp.code,
      currency: mp.currency,
      currentPrice: null,
      formattedPrice: null,
      listPrice: null,
      formattedListPrice: null,
      verifiedDiscountPercent: null,
      availability: null,
      lastVerifiedAt: rec.lastVerifiedAt,
      fallbackLabel: PRICING_POLICY.FALLBACK_PRICE_LABEL,
      affiliateUrl,
      apiImageUrl: null,
    };
  }

  const formattedPrice = formatVerifiedPrice(rec.currentPrice, mp.currency, mp.locale);
  const hasDiscount =
    typeof rec.listPrice === "number" &&
    rec.listPrice > rec.currentPrice &&
    typeof rec.verifiedDiscountPercent === "number" &&
    rec.verifiedDiscountPercent > 0;

  return {
    status: "verified",
    isVerified: Boolean(formattedPrice),
    marketplace: mp.code,
    currency: mp.currency,
    currentPrice: rec.currentPrice,
    formattedPrice,
    listPrice: hasDiscount ? rec.listPrice : null,
    formattedListPrice: hasDiscount ? formatVerifiedPrice(rec.listPrice, mp.currency, mp.locale) : null,
    verifiedDiscountPercent: hasDiscount ? rec.verifiedDiscountPercent : null,
    availability: rec.availability || "In Stock",
    lastVerifiedAt: rec.lastVerifiedAt,
    fallbackLabel: PRICING_POLICY.FALLBACK_PRICE_LABEL,
    affiliateUrl: rec.detailPageUrl || affiliateUrl,
    apiImageUrl: rec.imageUrl || null,
  };
}

/**
 * Core synchronization runner (supports batch sync, single ASIN refresh, and mock injection for tests).
 */
export async function syncProductPrices({
  products,
  state,
  client,
  targetAsin = null,
  force = false,
  now = new Date(),
  sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms)),
} = {}) {
  const nowMs = now.getTime();
  const nowIso = now.toISOString();
  const mp = getMarketplaceConfig(state.marketplace || "US");
  const syncIntervalHours = Math.max(
    PRICING_POLICY.MIN_SYNC_INTERVAL_HOURS,
    Number(state.config?.syncIntervalHours || PRICING_POLICY.DEFAULT_SYNC_INTERVAL_HOURS)
  );
  const maxAgeHours = Number(state.config?.maxPriceAgeHours || PRICING_POLICY.MAX_PRICE_AGE_HOURS);

  const nextState = JSON.parse(JSON.stringify(state));
  nextState.lastAttemptAt = nowIso;

  // Demote any expired previously-verified prices right away
  for (const [asin, rec] of Object.entries(nextState.products)) {
    if (rec.status === "verified" && isPriceStale(rec, nowMs, maxAgeHours)) {
      nextState.products[asin] = {
        ...rec,
        status: "stale",
        staleSince: rec.staleSince || nowIso,
      };
    }
  }

  // Filter target products
  let candidates = products;
  if (targetAsin) {
    const upper = String(targetAsin).trim().toUpperCase();
    candidates = products.filter((p) => p.asin.toUpperCase() === upper);
    if (!candidates.length) {
      throw new Error(`ASIN ${upper} not found in product catalog`);
    }
  }

  // Skip unnecessary API calls when within permitted sync interval (unless forced)
  if (!force && !targetAsin && nextState.lastSuccessfulSyncAt) {
    const elapsedHours = (nowMs - Date.parse(nextState.lastSuccessfulSyncAt)) / (1000 * 60 * 60);
    if (Number.isFinite(elapsedHours) && elapsedHours < syncIntervalHours) {
      return {
        state: nextState,
        summary: {
          skipped: true,
          reason: `Within configured sync interval (${elapsedHours.toFixed(2)}h < ${syncIntervalHours}h)`,
          updated: 0,
          failed: 0,
        },
      };
    }
  }

  // If credentials are absent, keep all existing product records intact and mark status clearly
  if (!client.hasCredentials()) {
    nextState.operationalStatus = "blocked_by_api_access";
    nextState.lastError = {
      at: nowIso,
      code: "NO_CREDENTIALS",
      message: "Amazon PA-API 5.0 credentials not configured; using safe 'Check current price on Amazon' fallback.",
    };
    for (const p of candidates) {
      if (!nextState.products[p.asin]) {
        nextState.products[p.asin] = {
          asin: p.asin,
          slug: p.slug,
          marketplace: mp.code,
          currency: mp.currency,
          status: "unverified",
          currentPrice: null,
          listPrice: null,
          verifiedDiscountPercent: null,
          availability: null,
          lastVerifiedAt: null,
          lastAttemptAt: nowIso,
          lastError: "PA-API credentials not configured",
        };
      }
    }
    return {
      state: nextState,
      summary: { skipped: false, blockedByCredentials: true, updated: 0, failed: 0 },
    };
  }

  let updated = 0;
  let failed = 0;
  const errorsThisRun = [];

  for (let i = 0; i < candidates.length; i += PRICING_POLICY.PAAPI_MAX_BATCH_SIZE) {
    if (i > 0) {
      await sleepImpl(PRICING_POLICY.PAAPI_MIN_REQUEST_DELAY_MS);
    }
    const chunk = candidates.slice(i, i + PRICING_POLICY.PAAPI_MAX_BATCH_SIZE);
    const asins = chunk.map((p) => p.asin);

    try {
      const { items, apiErrors } = await client.getItems(asins);
      const returnedByAsin = new Map();
      for (const rawItem of items) {
        if (rawItem?.ASIN) returnedByAsin.set(String(rawItem.ASIN).toUpperCase(), rawItem);
      }
      const apiErrByAsin = new Map();
      for (const e of apiErrors || []) {
        const msg = String(e.Message || e.Code || "Item error");
        for (const a of asins) {
          if (msg.includes(a)) apiErrByAsin.set(a, msg);
        }
      }

      for (const prod of chunk) {
        const prev = nextState.products[prod.asin] || {};
        const raw = returnedByAsin.get(prod.asin.toUpperCase());

        if (!raw) {
          failed++;
          const reason = apiErrByAsin.get(prod.asin) || "Product not returned or unavailable from Amazon PA-API";
          errorsThisRun.push({ asin: prod.asin, at: nowIso, code: "ITEM_UNAVAILABLE", message: reason });
          // Preserve existing metadata while marking price unavailable/unverified
          nextState.products[prod.asin] = {
            ...prev,
            asin: prod.asin,
            slug: prod.slug,
            marketplace: mp.code,
            currency: mp.currency,
            status: "unavailable",
            currentPrice: null,
            listPrice: null,
            verifiedDiscountPercent: null,
            availability: "Currently Unavailable",
            lastAttemptAt: nowIso,
            lastError: reason,
          };
          continue;
        }

        const norm = normalizePaapiItem(raw, mp);
        if (!norm.valid) {
          failed++;
          errorsThisRun.push({ asin: prod.asin, at: nowIso, code: "VALIDATION_FAILED", message: norm.reason });
          nextState.products[prod.asin] = {
            ...prev,
            asin: prod.asin,
            slug: prod.slug,
            marketplace: mp.code,
            currency: mp.currency,
            status: prev.status === "verified" && !isPriceStale(prev, nowMs, maxAgeHours) ? "stale" : "unverified",
            currentPrice: null,
            listPrice: null,
            verifiedDiscountPercent: null,
            lastAttemptAt: nowIso,
            lastError: norm.reason,
          };
          continue;
        }

        if (norm.currentPrice === null) {
          // Valid response, but no current offer price or out of stock
          nextState.products[prod.asin] = {
            ...prev,
            asin: prod.asin,
            slug: prod.slug,
            marketplace: mp.code,
            currency: mp.currency,
            status: norm.inStock ? "missing_price" : "unavailable",
            currentPrice: null,
            listPrice: null,
            verifiedDiscountPercent: null,
            availability: norm.availability,
            apiTitle: norm.title || prev.apiTitle || null,
            apiBrand: norm.brand || prev.apiBrand || null,
            imageUrl: norm.imageUrl || prev.imageUrl || null,
            detailPageUrl: norm.detailPageUrl || prev.detailPageUrl || null,
            lastAttemptAt: nowIso,
            lastError: norm.inStock ? "No offer price returned by PA-API" : "Item out of stock",
          };
          failed++;
          continue;
        }

        // Verified USD price!
        nextState.products[prod.asin] = {
          asin: prod.asin,
          slug: prod.slug,
          marketplace: mp.code,
          currency: mp.currency,
          status: "verified",
          currentPrice: norm.currentPrice,
          listPrice: norm.listPrice,
          verifiedDiscountPercent: norm.verifiedDiscountPercent,
          availability: norm.availability,
          apiTitle: norm.title || prev.apiTitle || null,
          apiBrand: norm.brand || prev.apiBrand || null,
          imageUrl: norm.imageUrl || prev.imageUrl || null,
          detailPageUrl: norm.detailPageUrl || buildMarketplaceProductUrl(prod.asin, mp.code),
          lastVerifiedAt: nowIso,
          lastAttemptAt: nowIso,
          lastError: null,
        };
        updated++;
      }
    } catch (batchErr) {
      const safeMsg = sanitizeErrorMessage(batchErr);
      const code = batchErr.code || "BATCH_ERROR";
      errorsThisRun.push({ asins, at: nowIso, code, message: safeMsg });
      for (const prod of chunk) {
        failed++;
        const prev = nextState.products[prod.asin] || {};
        // Preserve existing product record; mark price stale/unverified so fallback is shown safely
        nextState.products[prod.asin] = {
          ...prev,
          asin: prod.asin,
          slug: prod.slug,
          marketplace: mp.code,
          currency: mp.currency,
          status: prev.lastVerifiedAt ? "stale" : "unverified",
          lastAttemptAt: nowIso,
          lastError: safeMsg,
        };
      }
    }
  }

  if (updated > 0) {
    nextState.lastSuccessfulSyncAt = nowIso;
    nextState.operationalStatus = failed === 0 ? "operational" : "degraded";
    nextState.lastError = errorsThisRun.length ? errorsThisRun[0] : null;
  } else if (errorsThisRun.length) {
    nextState.operationalStatus = "degraded";
    nextState.lastError = errorsThisRun[0];
  }

  if (errorsThisRun.length) {
    nextState.recentErrors = [...errorsThisRun, ...(nextState.recentErrors || [])].slice(0, 25);
  }

  return {
    state: nextState,
    summary: { skipped: false, blockedByCredentials: false, updated, failed, errors: errorsThisRun },
  };
}

// Allow direct CLI execution: node scripts/pricing/price-sync-service.mjs [--force] [--asin B00DT2WL26]
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const asinIdx = args.indexOf("--asin");
  const targetAsin = asinIdx !== -1 ? args[asinIdx + 1] : null;

  const products = JSON.parse(fs.readFileSync(DEFAULT_PRODUCTS_PATH, "utf8"));
  const state = loadPricingState(DEFAULT_PRICING_STATE_PATH);
  const client = new PaapiClient();

  const { state: updatedState, summary } = await syncProductPrices({
    products,
    state,
    client,
    targetAsin,
    force,
  });
  savePricingState(updatedState, DEFAULT_PRICING_STATE_PATH);
  console.log("[Pricing Sync]", JSON.stringify({ operationalStatus: updatedState.operationalStatus, ...summary }));
}
