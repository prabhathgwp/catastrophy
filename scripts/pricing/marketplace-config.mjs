// Multi-marketplace pricing & affiliate architecture
// Primary marketplace: Amazon.com (United States, USD)
// Additional marketplaces can be enabled here without restructuring data/products.json.

import { SITE_CONFIG } from "../../config/site.config.js";

export const MARKETPLACES = {
  US: {
    code: "US",
    name: "Amazon.com",
    regionName: "United States",
    currency: "USD",
    currencySymbol: "$",
    locale: "en-US",
    marketplaceDomain: "www.amazon.com",
    paapiHost: "webservices.amazon.com",
    paapiRegion: "us-east-1",
    partnerTagEnv: "AMAZON_PARTNER_TAG",
    defaultPartnerTag: SITE_CONFIG.AMAZON_TAG,
  },
  // Extensible future regions (inactive until partner tags & PA-API keys are configured):
  CA: {
    code: "CA",
    name: "Amazon.ca",
    regionName: "Canada",
    currency: "CAD",
    currencySymbol: "CA$",
    locale: "en-CA",
    marketplaceDomain: "www.amazon.ca",
    paapiHost: "webservices.amazon.ca",
    paapiRegion: "us-east-1",
    partnerTagEnv: "AMAZON_PARTNER_TAG_CA",
    defaultPartnerTag: "",
  },
  UK: {
    code: "UK",
    name: "Amazon.co.uk",
    regionName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    locale: "en-GB",
    marketplaceDomain: "www.amazon.co.uk",
    paapiHost: "webservices.amazon.co.uk",
    paapiRegion: "eu-west-1",
    partnerTagEnv: "AMAZON_PARTNER_TAG_UK",
    defaultPartnerTag: "",
  },
};

export const PRICING_POLICY = {
  // Default permitted sync interval & staleness expiry (respects Amazon PA-API guidelines)
  DEFAULT_SYNC_INTERVAL_HOURS: 12,
  MIN_SYNC_INTERVAL_HOURS: 1,
  MAX_PRICE_AGE_HOURS: 24,
  PAAPI_MAX_BATCH_SIZE: 10,
  PAAPI_MIN_REQUEST_DELAY_MS: 1100, // Respect 1 req/sec default PA-API quota
  DEFAULT_TIMEOUT_MS: 10000,
  MAX_RETRIES: 3,
  FALLBACK_PRICE_LABEL: "Check current price on Amazon",
};

export function getMarketplaceConfig(code = SITE_CONFIG.PRIMARY_MARKETPLACE, env = process.env) {
  const key = String(code || "US").toUpperCase();
  const base = MARKETPLACES[key] || MARKETPLACES.US;
  const partnerTag = (env && env[base.partnerTagEnv]) || base.defaultPartnerTag;
  return { ...base, partnerTag };
}

export function buildMarketplaceProductUrl(asin, marketplaceCode = "US", env = process.env) {
  const mp = getMarketplaceConfig(marketplaceCode, env);
  const tagParam = mp.partnerTag ? `?tag=${encodeURIComponent(mp.partnerTag)}` : "";
  return `https://${mp.marketplaceDomain}/dp/${encodeURIComponent(asin)}${tagParam}`;
}

export function formatVerifiedPrice(amount, currency = "USD", locale = "en-US") {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) return null;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}
