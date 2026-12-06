# Catastrophy — Test & Verification Report

**Test Date:** 2026-12-06  
**Test Environment:** Windows / Node.js `v24.20.0` / Local HTTP Server (`127.0.0.1:4174`) + Headless Browser QA

---

## 1. Automated Unit Tests (`npm test` — `tests/pricing-sync.test.mjs`)

**Result: 12 / 12 PASSED (0 failed)**

| # | Test Scenario | Result |
| :--- | :--- | :--- |
| 0 | AWS SigV4 request signing & secret key non-leakage in Authorization header | **PASS** |
| 1 | Successful Amazon US USD price retrieval & verified list-price discount calculation | **PASS** |
| 2 | Missing offer price falls back cleanly to `"Check current price on Amazon"` | **PASS** |
| 3 | Stale price (> 24h TTL) automatically demotes to `"stale"` and hides outdated price | **PASS** |
| 4 | Currency validation rejects non-USD (`EUR`) payload on US marketplace | **PASS** |
| 5 | API rate limit (`HTTP 429`) retries with exponential backoff and recovers cleanly | **PASS** |
| 6 | Auth failure (`HTTP 401/403`) preserves existing product records & redacts secret keys | **PASS** |
| 7 | Network timeout (`AbortError`) preserves records and logs safe timeout error | **PASS** |
| 8 | Product removal / `OutOfStock` availability disables price display cleanly | **PASS** |
| 9 | Automatic recovery after transient `503` restores `"operational"` verified pricing | **PASS** |
| 10 | Malformed / negative price / invalid ASIN payload safely rejected | **PASS** |
| 11 | Blogger sync rejects `Global News Pulse` source and retains valid cache during `503` outage | **PASS** |

*No live Amazon purchases or orders were created during testing.*

---

## 2. Production Build & Static Compliance Audit (`npm run build && npm run build:dist && npm run audit`)

**Result: PASS — 0 Errors across 48 Generated HTML Pages**

- **Build output**: 44 canonical sitemap URLs, 15 editorial stories, 20 Cat Store items, `_site` artifact verified cleanly.
- **Link integrity**: 0 broken internal links across all 48 HTML files.
- **Affiliate compliance**: All **183 Amazon US links** match `https://www.amazon.com/dp/{ASIN}?tag=catastrophy02-20` with `rel="nofollow sponsored noopener"` and `target="_blank"`.
- **Content & Safety**: 0 eBay references, 0 Global News Pulse references, 0 AdSense scripts, 0 stale `#1 Best Seller` claims, 0 credential strings, valid JSON-LD on every page, `alt` attribute on every `<img>`, and verified **zero top affiliate banners** on pure lifestyle stories (`Cat Breeds`, `Funny Cats`, `Cat Facts`).

---

## 3. Live Desktop (`1280x800`) & Mobile (`375x812`) Browser Verification

| Route / Check | Desktop | Mobile (`375x812`) | Result |
| :--- | :--- | :--- | :--- |
| `/` — Magazine Hero (`"A little more purr in your day."`), cat photo loaded (`HTTP 200`), Featured Story, `"Fresh from the cat world"` + `Load More Stories` button, 7 Topic Cards, Compact Store Preview (`"A little something for your feline friend."`) | Zero console errors, 0 failed local requests | 0px horizontal overflow | **PASS** |
| `/stories/?category=cat-breeds` — Query pre-filtering & instant search | Filters cleanly to Cat Breeds + search works | Responsive grid | **PASS** |
| `/guides/gentle-indoor-cat-breeds-for-apartments.html` — Pure editorial story | Hero Ragdoll photo loaded (`200`), Pexels credit, sticky TOC, zero top affiliate banner | Readable measure | **PASS** |
| `/store/` — Dedicated Cat Store | 20 items, `"Check current price on Amazon"` fallback, `"Cat Toys"` filters to 4 items | Clean stacking | **PASS** |
| `/products/smartcat-ultimate-scratching-post.html` — Product detail page | Fallback pricing, `tag=catastrophy02-20`, related products & stories | 0px overflow + sticky bottom CTA visible | **PASS** |
| `/admin/pricing-status.html` — Read-only Admin overview | Shows `US (USD)`, `blocked_by_api_access`, `0 / 20`, 20-row table, zero credentials | Scrollable table | **PASS** |

### Visual Polish Fix Applied After QA
- Tightened `<480px` mobile header wordmark (`1.12rem`, `30px` logo) and icon button spacing (`38px` width, `4px` gap) after browser QA spotted minor edge crowding on the `"y"` in `"Catastrophy"` at `360px` inner width; rebuilt and re-audited with 0 errors.
