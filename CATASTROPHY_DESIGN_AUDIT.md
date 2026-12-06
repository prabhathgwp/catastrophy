# Catastrophy — Phase 1 Project & Design Audit

**Audit Date:** 2026-12-06  
**Project Directory:** `C:\Catastrophy\website`  
**Git Repository:** `https://github.com/prabhathgwp/catastrophy.git` (Branch: `main`)  
**Production URL:** `https://catastrophy.protechsystems.lk/`  
**Rollback Checkpoint Tag:** `backup-pre-magazine-redesign-2026-12-06` (Commit `7c42cb2`)

---

## 1. Existing Framework, Runtime & Deployment Architecture

| Layer | Finding |
| :--- | :--- |
| **Runtime** | Node.js `v24.20.0` (ESM, `"type": "module"`, zero npm dependencies) |
| **Build System** | Custom zero-dependency static site generator (`scripts/build.mjs`) + automated compliance/link auditor (`scripts/audit.mjs`) |
| **Hosting** | GitHub Pages with custom domain `catastrophy.protechsystems.lk` via `CNAME` and `.nojekyll` |
| **CI/CD Workflow** | `.github/workflows/deploy.yml` (runs `node scripts/build.mjs --out _site` and deploys via `actions/deploy-pages@v4`; root HTML is also built so branch-root Pages works seamlessly) |
| **Styling & JS** | Plain modular CSS (`src/styles/main.css` → `assets/css/main.css`) and vanilla JS (`src/scripts/site.js` → `assets/js/site.js`) |

---

## 2. Existing Pages, Routes & Components

- **Current Home (`/index.html`)**: Previously structured as a product-review affiliate directory leading with "20 Researched Essentials" and a product comparison table above editorial articles. **Gap:** Felt like an affiliate catalog rather than a playful, editorial-first cat lifestyle magazine.
- **Current Store (`/shop.html` & `/products/{slug}.html`)**: 20 verified Amazon cat products across 5 legacy categories (`Toys`, `Scratchers & Trees`, `Beds & Hammocks`, `Fountains & Feeders`, `Grooming & Litter Accessories`). **Gap:** Needed migration to dedicated `/store/` route (keeping `/shop.html` working for backward compatibility), reorganization into the 7 Cat Store categories, and automatic Amazon US PA-API pricing infrastructure with verified-USD filtering/sorting and safe fallback.
- **Current Editorial (`/guides/` & `content/*.md`)**: 12 original Markdown guides (6 roundups, 4 how-to guides, 2 buying guides). **Gap:** Needed magazine-style `/stories/` experience, real expressive cat photography with transparent stock attribution, expansion to cover all 7 magazine categories (`Cat Care`, `Cat Health`, `Cat Nutrition`, `Cat Behaviour`, `Cat Breeds`, `Funny Cats`, `Cat Facts`), and removal of blanket affiliate banners on non-commercial lifestyle stories.
- **Trust & Legal Pages**: `/about.html`, `/contact.html`, `/disclaimer.html`, `/privacy-policy.html`, `/terms.html`, `/404.html`, `/quiz.html`.

---

## 3. Product Data Source & Amazon Pricing Audit

- **Data Source**: `data/products.json` containing 20 real, low-risk Amazon.com cat products across 20 distinct brands with ASINs and single-source affiliate tag `catastrophy02-20` (`config/site.config.js`).
- **Pricing Status**: Currently displays price tiers only (`budget` / `mid` / `premium`) and `"Check current price on Amazon"` buttons with zero hardcoded or estimated prices.
- **PA-API Readiness**: No `AMAZON_PAAPI_ACCESS_KEY` or `AMAZON_PAAPI_SECRET_KEY` credentials are currently stored in the repository or local environment. Full server-side AWS SigV4 PA-API 5.0 synchronization, stale-price protection, admin tooling, scheduled GitHub Actions sync, and mocked unit tests must be built while strictly preserving `"Check current price on Amazon"` fallback until live API credentials are enabled.

---

## 4. Blogger Integration Audit

- **Inspection Scope**: Checked `C:\Catastrophy\website` (all tracked files and full git history), `C:\Catastrophy\.env.example`, `C:\Catastrophy\CATASTROPHY.json`, and parent helper scripts without touching any unrelated workspace or Global News Pulse automation.
- **Finding**: **No Google Blogger Blog ID or Blogger API integration currently exists** in the Catastrophy project. (A legacy n8n webhook path was named `autoblogger-trigger`, which previously committed static HTML directly to GitHub `posts/`, not Google Blogger.)
- **Action Plan**:
  1. Build a clean, server-side Blogger sync service (`scripts/sync-blogger.mjs` + `.github/workflows/sync-content.yml`) configured strictly via server-side environment variables (`CATASTROPHY_BLOGGER_BLOG_ID` / `CATASTROPHY_BLOGGER_FEED_URL` / optional `BLOGGER_API_KEY`).
  2. Enforce an explicit source guard that **rejects Global News Pulse** or any non-Catastrophy blog source.
  3. Cache valid fetched Blogger articles in `data/blogger-cache.json` (retaining last valid cache if Blogger is unreachable), preserve original Blogger canonical URLs, deduplicate cleanly, and seamlessly combine with Catastrophy's own published editorial articles so the magazine homepage always showcases real published cat stories with zero fabricated Blogger entries.

---

## 5. Assets, Imagery & SEO Audit

- **Brand Asset Preserved**: `favicon.svg` (rounded amber square with white cat silhouette).
- **Licensed Cat Photography**: `C:\Catastrophy\pexels_fallback_pool.json` contains 30 curated, Pexels-licensed cat photographs with exact photographer names and Pexels source URLs—ideal for responsive magazine hero and story photography with transparent attribution (never misrepresenting stock photos as original photography).
- **SEO Present**: Unique titles/descriptions, canonical URLs, Open Graph/Twitter cards, JSON-LD (`Organization`, `WebSite`, `Article`, `BreadcrumbList`, `FAQPage`, `ItemList`), `robots.txt`, and auto-generated `sitemap.xml`.
- **Enhancements Needed**: Update Open Graph `og:image` with real story/hero photography, add `Product` / `Offer` JSON-LD strictly when verified USD PA-API pricing exists, add `Disallow: /admin/` to `robots.txt`, and upgrade visual design tokens to the Catastrophy magazine palette (`#FFF9F0`, `#F5EBDD`, `#F28B45`, `#E9A18B`, `#302820`, `#80766B`) with `Nunito` / `Baloo 2` + `DM Sans` / `Inter` typography.

---

## 6. Security & Secrets Audit

- Zero API keys or secrets exist in `C:\Catastrophy\website`.
- `.gitignore` must explicitly ignore `.env`, `.env.local`, and local admin/secret files so server-side Blogger API keys and Amazon PA-API credentials can never be committed or leaked to frontend bundles.
- No unrelated systems or Global News Pulse automations are modified.
