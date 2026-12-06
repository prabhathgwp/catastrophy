# Catastrophy — Amazon US Automatic Product Pricing Report

**Date:** 2026-12-06  
**Primary Marketplace:** Amazon.com (United States)  
**Currency:** USD (`$`)  
**Affiliate Partner Tag:** `catastrophy02-20` (configured once in `config/site.config.js` & overridable via `AMAZON_PARTNER_TAG`)

---

## 1. Current Operational Status

**Status: `PARTIALLY IMPLEMENTED / BLOCKED BY API ACCESS`**

- **What IS fully built, tested & deployed:**
  - Multi-marketplace pricing architecture (`scripts/pricing/marketplace-config.mjs`) prioritizing **Amazon.com (US / USD)** and extensible to future regions (`CA`, `UK`, etc.) without restructuring `data/products.json`.
  - Complete zero-dependency **Amazon PA-API 5.0 `GetItems` client** (`scripts/pricing/paapi-client.mjs`) using Node built-in `node:crypto` AWS Signature Version 4 (`AWS4-HMAC-SHA256`), 10-ASIN batching, 1.1s pacing, exponential backoff retries on `429`/`5xx`/timeouts, strict `USD` currency validation, and secret redaction on all errors.
  - Centralized **Pricing Synchronization & Stale-Price Protection Service** (`scripts/pricing/price-sync-service.mjs`) managing `data/pricing-state.json`, tracking `lastAttemptAt`, `lastSuccessfulSyncAt`, `lastVerifiedAt`, per-product verification state, error history, configurable `syncIntervalHours` (default 12h), and strict `maxPriceAgeHours` TTL (default 24h).
  - **Administrative controls**: CLI tool (`scripts/pricing/admin.mjs` supporting `status`, `sync`, `refresh --asin <ASIN>`, `failed`, `config`), scheduled + manual GitHub Actions workflow (`.github/workflows/sync-pricing.yml`), and a read-only `noindex` operational overview page (`/admin/pricing-status.html`).
  - **Storefront integration**: All 20 Cat Store cards and product detail pages automatically display verified USD prices, verified list-price savings (strictly when both prices are verified USD and `listPrice > currentPrice`), availability, last-verified timestamp, and authorized PA-API product images whenever live synced data is valid — and seamlessly fall back to **`"Check current price on Amazon"`** whenever prices are unverified, missing, out-of-stock, non-USD, or stale.
  - **12/12 automated mocked unit tests passing** (`tests/pricing-sync.test.mjs`).

- **What blocks live automatic pricing right now:**
  - Amazon Product Advertising API (PA-API 5.0) requires an approved Amazon Associates account that meets Amazon's qualifying-sales eligibility threshold and has active `AMAZON_PAAPI_ACCESS_KEY` and `AMAZON_PAAPI_SECRET_KEY` credentials.
  - Because no PA-API credentials are currently configured in GitHub Actions Secrets or `.env`, all 20 products are cleanly marked `status: "unverified"` in `data/pricing-state.json` and safely display **`"Check current price on Amazon"`** with zero scraped, estimated, or fabricated prices.

---

## 2. How to Activate Live Amazon US Automatic Pricing

Once your Amazon Associates account (`catastrophy02-20`) is approved and PA-API 5.0 access is granted:
1. Generate your PA-API 5.0 Access Key and Secret Key inside Amazon Associates Central → **Tools → Product Advertising API**.
2. Add the following repository secrets in GitHub (**Settings → Secrets and variables → Actions**):
   - `AMAZON_PAAPI_ACCESS_KEY`
   - `AMAZON_PAAPI_SECRET_KEY`
   - `AMAZON_PARTNER_TAG` = `catastrophy02-20`
3. Trigger **GitHub Actions → Sync Amazon US Product Pricing (PA-API 5.0) → Run workflow** (or wait for the automatic twice-daily schedule at `04:15` and `16:15 UTC`).
4. The workflow fetches verified USD prices, availability, and authorized images, updates `data/pricing-state.json`, rebuilds the site, and deploys automatically.

---

## 3. Compliance & Safety Guarantees

- Zero HTML scraping of Amazon pages; zero AI-estimated prices; zero fabricated discounts, star ratings, or customer reviews.
- Automatic 24-hour staleness expiry prevents outdated prices from ever displaying as current.
- All credentials stay strictly server-side (GitHub Actions Secrets / gitignored `.env`) and are automatically redacted if an upstream error message ever echoes them.
- All 183 outbound Amazon links carry `rel="nofollow sponsored noopener"`, `target="_blank"`, and `?tag=catastrophy02-20`.
