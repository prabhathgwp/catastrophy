// Zero-dependency Amazon Product Advertising API (PA-API 5.0) client
// Uses Node built-in node:crypto for AWS Signature Version 4 (AWS4-HMAC-SHA256).
// Strictly server-side only; never scrapes HTML or exposes credentials in logs.

import crypto from "node:crypto";
import { PRICING_POLICY, getMarketplaceConfig } from "./marketplace-config.mjs";

const SERVICE = "ProductAdvertisingAPI";
const TARGET_GET_ITEMS = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems";
const PATH_GET_ITEMS = "/paapi5/getitems";

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data, "utf8").digest("hex");
}

function hmac(key, data) {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

export function signAwsV4Request({
  accessKey,
  secretKey,
  host,
  region,
  path,
  target,
  payload,
  amzDate,
}) {
  const dateStamp = amzDate.slice(0, 8);
  const contentEncoding = "amz-1.0";
  const contentType = "application/json; charset=utf-8";

  const canonicalHeaders =
    `content-encoding:${contentEncoding}\n` +
    `content-type:${contentType}\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${target}\n`;

  const signedHeaders = "content-encoding;content-type;host;x-amz-date;x-amz-target";
  const payloadHash = sha256Hex(payload);
  const canonicalRequest = [
    "POST",
    path,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${SERVICE}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, SERVICE);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign, "utf8").digest("hex");

  return {
    "content-encoding": contentEncoding,
    "content-type": contentType,
    host,
    "x-amz-date": amzDate,
    "x-amz-target": target,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
}

export function formatAmzDate(date = new Date()) {
  return date.toISOString().replace(/[:-]|\.\d{3}/g, "");
}

export function sanitizeErrorMessage(err, secrets = []) {
  let msg = String(err?.message || err || "Unknown PA-API error");
  for (const s of secrets) {
    if (s && s.length >= 4) {
      msg = msg.split(s).join("[REDACTED]");
    }
  }
  return msg;
}

export function normalizePaapiItem(item, marketplace) {
  if (!item || typeof item !== "object" || !item.ASIN) {
    return { valid: false, reason: "Malformed item payload (missing ASIN)" };
  }

  const asin = String(item.ASIN).trim().toUpperCase();
  if (!/^[A-Z0-9]{10}$/.test(asin)) {
    return { valid: false, reason: `Invalid ASIN format: ${asin}` };
  }

  const listing = item.Offers?.Listings?.[0] || null;
  const priceObj = listing?.Price || null;
  const savingBasis = listing?.SavingBasis || null;

  const amount = typeof priceObj?.Amount === "number" ? priceObj.Amount : null;
  const currency = priceObj?.Currency ? String(priceObj.Currency).toUpperCase() : null;

  const title = item.ItemInfo?.Title?.DisplayValue || null;
  const brand = item.ItemInfo?.ByLineInfo?.Brand?.DisplayValue || null;
  const imagePrimary = item.Images?.Primary?.Large?.URL || item.Images?.Primary?.Medium?.URL || null;
  const availability = listing?.Availability?.Message || listing?.Availability?.Type || null;
  const detailPageUrl = item.DetailPageURL || null;

  // Validate currency strictly against marketplace (USD for US)
  if (amount !== null && currency !== marketplace.currency) {
    return {
      valid: false,
      asin,
      reason: `Currency mismatch: expected ${marketplace.currency}, received ${currency || "UNKNOWN"}`,
    };
  }

  if (amount !== null && (!Number.isFinite(amount) || amount <= 0)) {
    return { valid: false, asin, reason: `Invalid price amount: ${amount}` };
  }

  // Validate list price ONLY when verified in matching currency & strictly > current price
  let listPrice = null;
  let verifiedDiscountPercent = null;
  if (
    amount !== null &&
    savingBasis &&
    typeof savingBasis.Amount === "number" &&
    Number.isFinite(savingBasis.Amount) &&
    String(savingBasis.Currency || "").toUpperCase() === marketplace.currency &&
    savingBasis.Amount > amount
  ) {
    listPrice = Number(savingBasis.Amount.toFixed(2));
    verifiedDiscountPercent = Math.round(((listPrice - amount) / listPrice) * 100);
  }

  const isOutOfStock = Boolean(
    availability && /out of stock|currently unavailable/i.test(String(availability))
  );

  return {
    valid: true,
    asin,
    marketplace: marketplace.code,
    currency: marketplace.currency,
    currentPrice: amount !== null && !isOutOfStock ? Number(amount.toFixed(2)) : null,
    listPrice: !isOutOfStock ? listPrice : null,
    verifiedDiscountPercent: !isOutOfStock ? verifiedDiscountPercent : null,
    availability: availability || (amount !== null ? "Available" : "Unavailable"),
    inStock: amount !== null && !isOutOfStock,
    title,
    brand,
    imageUrl: imagePrimary,
    detailPageUrl,
  };
}

export class PaapiClient {
  constructor({
    accessKey = process.env.AMAZON_PAAPI_ACCESS_KEY || "",
    secretKey = process.env.AMAZON_PAAPI_SECRET_KEY || "",
    marketplaceCode = process.env.AMAZON_MARKETPLACE || "US",
    partnerTag = "",
    fetchImpl = globalThis.fetch,
    timeoutMs = PRICING_POLICY.DEFAULT_TIMEOUT_MS,
    maxRetries = PRICING_POLICY.MAX_RETRIES,
    baseBackoffMs = 1200,
    sleepImpl = (ms) => new Promise((r) => setTimeout(r, ms)),
  } = {}) {
    this.accessKey = String(accessKey || "").trim();
    this.secretKey = String(secretKey || "").trim();
    this.marketplace = getMarketplaceConfig(marketplaceCode);
    if (partnerTag) this.marketplace.partnerTag = partnerTag;
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
    this.maxRetries = maxRetries;
    this.baseBackoffMs = baseBackoffMs;
    this.sleep = sleepImpl;
  }

  hasCredentials() {
    return Boolean(this.accessKey && this.secretKey && this.marketplace.partnerTag);
  }

  async getItems(asins) {
    if (!this.hasCredentials()) {
      const err = new Error("PA-API credentials are not configured (missing AMAZON_PAAPI_ACCESS_KEY or AMAZON_PAAPI_SECRET_KEY)");
      err.code = "NO_CREDENTIALS";
      throw err;
    }

    const batch = asins.slice(0, PRICING_POLICY.PAAPI_MAX_BATCH_SIZE);
    const bodyObj = {
      ItemIds: batch,
      ItemIdType: "ASIN",
      PartnerTag: this.marketplace.partnerTag,
      PartnerType: "Associates",
      Marketplace: this.marketplace.marketplaceDomain,
      Resources: [
        "Images.Primary.Large",
        "ItemInfo.Title",
        "ItemInfo.ByLineInfo",
        "Offers.Listings.Price",
        "Offers.Listings.SavingBasis",
        "Offers.Listings.Availability.Message",
        "Offers.Listings.Availability.Type",
      ],
    };
    const payload = JSON.stringify(bodyObj);
    const url = `https://${this.marketplace.paapiHost}${PATH_GET_ITEMS}`;

    let lastError = null;
    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      const amzDate = formatAmzDate();
      const headers = signAwsV4Request({
        accessKey: this.accessKey,
        secretKey: this.secretKey,
        host: this.marketplace.paapiHost,
        region: this.marketplace.paapiRegion,
        path: PATH_GET_ITEMS,
        target: TARGET_GET_ITEMS,
        payload,
        amzDate,
      });

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const res = await this.fetchImpl(url, {
          method: "POST",
          headers,
          body: payload,
          signal: controller.signal,
        });
        clearTimeout(timer);

        let json = null;
        try {
          json = await res.json();
        } catch {
          json = null;
        }

        if (res.status === 401 || res.status === 403) {
          const err = new Error(`PA-API authentication rejected (HTTP ${res.status})`);
          err.code = "AUTH_FAILED";
          err.status = res.status;
          throw err;
        }

        if (res.status === 429 || res.status >= 500) {
          const err = new Error(`PA-API transient failure (HTTP ${res.status})`);
          err.code = res.status === 429 ? "RATE_LIMITED" : "UPSTREAM_ERROR";
          err.status = res.status;
          err.retryable = true;
          throw err;
        }

        if (!res.ok || !json) {
          const apiMsg = json?.Errors?.[0]?.Message || `HTTP ${res.status}`;
          const err = new Error(`PA-API request failed: ${apiMsg}`);
          err.code = "API_ERROR";
          throw err;
        }

        const items = json.ItemsResult?.Items || [];
        const apiErrors = json.Errors || [];
        return { items, apiErrors };
      } catch (err) {
        clearTimeout(timer);
        if (err.name === "AbortError") {
          const timeoutErr = new Error(`PA-API request timed out after ${this.timeoutMs}ms`);
          timeoutErr.code = "TIMEOUT";
          timeoutErr.retryable = true;
          lastError = timeoutErr;
        } else {
          lastError = err;
        }

        const shouldRetry = Boolean(lastError.retryable) && attempt < this.maxRetries;
        if (shouldRetry) {
          const delay = this.baseBackoffMs * Math.pow(2, attempt);
          await this.sleep(delay);
          continue;
        }

        const safeErr = new Error(sanitizeErrorMessage(lastError, [this.accessKey, this.secretKey]));
        safeErr.code = lastError.code || "SYNC_ERROR";
        throw safeErr;
      }
    }

    throw lastError;
  }
}
