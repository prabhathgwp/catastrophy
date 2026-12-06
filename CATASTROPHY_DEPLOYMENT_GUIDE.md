# Catastrophy — Deployment & Operations Guide

**Production Domain:** `https://catastrophy.protechsystems.lk/`  
**Repository:** `https://github.com/prabhathgwp/catastrophy.git` (`main`)  
**Hosting:** GitHub Pages (with custom domain via `CNAME` and `.nojekyll`)

---

## 1. Deployment Process

Catastrophy deploys automatically on every push to `main`:
- **GitHub Actions Pages Workflow**: `.github/workflows/deploy.yml` runs `node scripts/build.mjs --out _site` and publishes `_site` via `actions/deploy-pages@v4`.
- **Branch-Root Compatibility**: Built static files are also committed cleanly to repo root, so GitHub Pages works identically whether **Settings → Pages → Source** is set to **GitHub Actions** or **Deploy from branch (`main` / root)**.

### Local Build & Verification Commands
```powershell
cd C:\Catastrophy\website
npm run build        # Build static site into repo root
npm test             # Run 12 mocked PA-API pricing & Blogger sync tests
npm run audit        # Audit all HTML pages, links, SEO schemas & compliance
```

---

## 2. Enabling Dedicated Catastrophy Blogger Sync

1. Confirm your dedicated **Catastrophy** Blogger Blog ID (never use an unrelated blog ID such as Global News Pulse; the sync service actively blocks it).
2. In GitHub repo **Settings → Secrets and variables → Actions**, add:
   - `CATASTROPHY_BLOGGER_BLOG_ID` (your Catastrophy Blogger Blog ID), **or** `CATASTROPHY_BLOGGER_FEED_URL` (your Catastrophy Blogspot URL)
   - `BLOGGER_API_KEY` *(optional — only needed if using Blogger API v3 instead of public JSON feed)*
3. Run **Actions → Sync Catastrophy Blogger Stories → Run workflow**.
4. Valid stories cache in `data/blogger-cache.json` and automatically appear in **"Fresh from the cat world"** with original Blogger canonical URLs preserved.

---

## 3. Enabling Automatic Amazon US PA-API Pricing

1. Confirm your Amazon Associates account (`catastrophy02-20`) is approved and eligible for PA-API 5.0.
2. In GitHub repo **Settings → Secrets and variables → Actions**, add:
   - `AMAZON_PAAPI_ACCESS_KEY`
   - `AMAZON_PAAPI_SECRET_KEY`
   - `AMAZON_PARTNER_TAG` = `catastrophy02-20`
3. Run **Actions → Sync Amazon US Product Pricing (PA-API 5.0) → Run workflow** (or wait for the scheduled 12-hour sync).
4. Monitor status anytime at `/admin/pricing-status.html` (read-only, `noindex`) or locally via:
   ```powershell
   npm run pricing:status
   npm run pricing:failed
   node scripts/pricing/admin.mjs refresh --asin B00DT2WL26
   node scripts/pricing/admin.mjs config --interval 12 --max-age 24
   ```

---

## 4. Rollback Instructions

A complete Git rollback tag was created before any redesign files were changed:
- **Rollback Tag:** `backup-pre-magazine-redesign-2026-12-06` (Commit `7c42cb2`)

To revert production cleanly to the pre-redesign checkpoint without rewriting shared history:
```powershell
cd C:\Catastrophy\website
git revert --no-commit backup-pre-magazine-redesign-2026-12-06..HEAD
git commit -m "revert: restore pre-magazine-redesign checkpoint"
git push origin main
```
Or inspect/branch directly from the checkpoint:
```powershell
git checkout -b rollback-check backup-pre-magazine-redesign-2026-12-06
```
