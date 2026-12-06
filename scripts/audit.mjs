#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG } from "../config/site.config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const errors = [];

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "_site", "node_modules", "src", "content", "internal", "design-system", "scripts", "config", "tests"].includes(entry.name)) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, list);
    else if (entry.name.endsWith(".html")) list.push(full);
  }
  return list;
}

const htmlFiles = walkHtml(ROOT);
console.log(`Auditing ${htmlFiles.length} generated HTML pages...`);

const titles = new Map();
let totalAffiliateLinks = 0;

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const isAlias = rel === "shop.html" || rel === "guides/index.html";

  if (!/<html\s+lang="en">/i.test(html)) errors.push(`${rel}: missing lang="en"`);
  if (!/<meta\s+name="viewport"/i.test(html)) errors.push(`${rel}: missing viewport meta`);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`${rel}: expected 1 <h1>, found ${h1Count}`);

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) errors.push(`${rel}: missing <title>`);
  else if (!isAlias) {
    const t = titleMatch[1].trim();
    if (titles.has(t)) errors.push(`${rel}: duplicate title "${t}" (same as ${titles.get(t)})`);
    else titles.set(t, rel);
  }

  if (!/<meta\s+name="description"\s+content="([^"]+)"/i.test(html)) {
    errors.push(`${rel}: missing meta description`);
  }
  if (!/<link\s+rel="canonical"\s+href="https:\/\/catastrophy\.protechsystems\.lk\//i.test(html)) {
    errors.push(`${rel}: missing or invalid canonical URL`);
  }
  if (!html.includes(SITE_CONFIG.AMAZON_DISCLOSURE)) {
    errors.push(`${rel}: missing required Amazon disclosure`);
  }

  // Compliance & safety checks
  if (/\bebay\b/i.test(html)) errors.push(`${rel}: contains forbidden eBay reference`);
  if (/global news pulse/i.test(html)) errors.push(`${rel}: contains forbidden Global News Pulse reference`);
  if (/adsbygoogle|pagead2\.googlesyndication/i.test(html)) errors.push(`${rel}: contains AdSense script`);
  if (/official amazon/i.test(html)) errors.push(`${rel}: contains "official Amazon" phrasing`);
  if (/#1\s+best\s+seller/i.test(html)) errors.push(`${rel}: contains stale "#1 Best Seller" rank claim`);
  if (/AKIA[A-Z0-9]{12,}|AMAZON_PAAPI_SECRET_KEY=/i.test(html)) errors.push(`${rel}: potential credential leakage`);

  // Ensure pure editorial stories do NOT get spammed with top affiliate disclosure banners
  if (
    rel === "guides/gentle-indoor-cat-breeds-for-apartments.html" ||
    rel === "guides/why-cats-knock-things-off-tables-and-other-quirks.html" ||
    rel === "guides/fascinating-facts-about-cat-whiskers-purring-and-sleep.html"
  ) {
    if (html.includes('aria-label="Affiliate disclosure"')) {
      errors.push(`${rel}: non-affiliate editorial story should not display top affiliate banner`);
    }
  }

  // JSON-LD validity
  for (const m of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }

  // Image alt checks
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\balt=/.test(m[0])) errors.push(`${rel}: <img> missing alt attribute`);
  }

  // Link integrity + affiliate link format
  for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href="([^"]+)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1];

    if (href.includes("amazon.com")) {
      totalAffiliateLinks++;
      const expected = new RegExp(`^https:\\/\\/www\\.amazon\\.com\\/dp\\/[A-Z0-9]{10}\\?tag=${SITE_CONFIG.AMAZON_TAG}$`);
      if (!expected.test(href)) errors.push(`${rel}: malformed Amazon link -> ${href}`);
      if (!/rel="nofollow sponsored noopener"/i.test(attrs)) errors.push(`${rel}: Amazon link missing rel -> ${href}`);
      if (!/target="_blank"/i.test(attrs)) errors.push(`${rel}: Amazon link missing target="_blank" -> ${href}`);
    } else if (href.startsWith("/") && !href.startsWith("//")) {
      const cleanPath = href.split("#")[0].split("?")[0];
      const targetFile =
        cleanPath === "/"
          ? path.join(ROOT, "index.html")
          : cleanPath.endsWith("/")
            ? path.join(ROOT, cleanPath.slice(1), "index.html")
            : path.join(ROOT, cleanPath.slice(1));
      if (!fs.existsSync(targetFile)) {
        errors.push(`${rel}: broken internal link "${href}"`);
      }
    }
  }
}

// Verify required routes & deliverables
const requiredFiles = [
  "index.html",
  "stories/index.html",
  "store/index.html",
  "shop.html",
  "quiz.html",
  "about.html",
  "contact.html",
  "disclaimer.html",
  "privacy-policy.html",
  "terms.html",
  "404.html",
  "admin/pricing-status.html",
  "robots.txt",
  "sitemap.xml",
  "CNAME",
  ".nojekyll",
  "data/products.json",
  "data/pricing-state.json",
  "data/blogger-cache.json",
  ".github/workflows/deploy.yml",
  ".github/workflows/sync-pricing.yml",
  ".github/workflows/sync-content.yml",
];

for (const rf of requiredFiles) {
  if (!fs.existsSync(path.join(ROOT, rf))) errors.push(`Missing required file: ${rf}`);
}

console.log(`Summary: ${htmlFiles.length} HTML pages checked, ${totalAffiliateLinks} Amazon US affiliate links verified.`);
if (errors.length) {
  console.error("\nAUDIT ERRORS:");
  errors.forEach((e) => console.error("  [FAIL]", e));
  process.exit(1);
}
console.log("\nALL AUDIT CHECKS PASSED WITH ZERO ERRORS!");
