#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG } from "../config/site.config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const errors = [];
const warnings = [];

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "_site", "node_modules", "src", "content", "internal", "design-system", "scripts", "config"].includes(entry.name)) {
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
const descriptions = new Map();
let totalAffiliateLinks = 0;

for (const file of htmlFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");

  // 1. HTML lang & viewport & single h1
  if (!/<html\s+lang="en">/i.test(html)) errors.push(`${rel}: missing lang="en"`);
  if (!/<meta\s+name="viewport"/i.test(html)) errors.push(`${rel}: missing viewport meta`);
  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) errors.push(`${rel}: expected 1 <h1>, found ${h1Count}`);

  // 2. Unique title & meta description & canonical
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) errors.push(`${rel}: missing <title>`);
  else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) errors.push(`${rel}: duplicate title "${t}" (same as ${titles.get(t)})`);
    else titles.set(t, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  if (!descMatch) errors.push(`${rel}: missing meta description`);
  else {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) errors.push(`${rel}: duplicate description (same as ${descriptions.get(d)})`);
    else descriptions.set(d, rel);
  }

  if (!/<link\s+rel="canonical"\s+href="https:\/\/catastrophy\.protechsystems\.lk\//i.test(html)) {
    errors.push(`${rel}: missing or invalid canonical URL`);
  }

  // 3. Required Amazon disclosure on EVERY page
  if (!html.includes(SITE_CONFIG.AMAZON_DISCLOSURE)) {
    errors.push(`${rel}: missing required Amazon disclosure`);
  }

  // 4. Compliance red-flag scans
  if (/\bebay\b/i.test(html)) errors.push(`${rel}: contains forbidden eBay reference`);
  if (/adsbygoogle|pagead2\.googlesyndication/i.test(html)) errors.push(`${rel}: contains AdSense script`);
  if (/data-ad-slot/i.test(html)) errors.push(`${rel}: contains visible ad slot while ADS_ENABLED=false`);
  if (/media-amazon\.com|images-na\.ssl-images-amazon\.com/i.test(html)) errors.push(`${rel}: hotlinks Amazon image`);
  if (/official amazon/i.test(html)) errors.push(`${rel}: contains "official Amazon" phrasing`);
  if (/#1\s+best\s+seller/i.test(html)) errors.push(`${rel}: contains stale "#1 Best Seller" rank claim`);
  if (/\$\d+/i.test(html)) errors.push(`${rel}: contains exact dollar price (forbidden by Amazon compliance)`);
  if (/cdn\.tailwindcss\.com|font-awesome|cloudflare/i.test(html)) errors.push(`${rel}: contains heavy third-party CDN dependency`);

  // 5. Validate JSON-LD syntax
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      errors.push(`${rel}: invalid JSON-LD (${e.message})`);
    }
  }

  // 6. Validate all <img> have alt attributes
  const imgMatches = [...html.matchAll(/<img\b[^>]*>/gi)];
  for (const m of imgMatches) {
    if (!/\balt=/.test(m[0])) errors.push(`${rel}: <img> missing alt attribute -> ${m[0]}`);
  }

  // 7. Validate all anchor links (internal integrity + affiliate link attributes)
  const aMatches = [...html.matchAll(/<a\b([^>]*)>/gi)];
  for (const m of aMatches) {
    const attrs = m[1];
    const hrefMatch = attrs.match(/href="([^"]+)"/i);
    if (!hrefMatch) continue;
    const href = hrefMatch[1];

    if (href.includes("amazon.com")) {
      totalAffiliateLinks++;
      const expectedPattern = new RegExp(`^https:\\/\\/www\\.amazon\\.com\\/dp\\/[A-Z0-9]{10}\\?tag=${SITE_CONFIG.AMAZON_TAG}$`);
      if (!expectedPattern.test(href)) {
        errors.push(`${rel}: malformed Amazon affiliate URL -> ${href}`);
      }
      if (!/rel="nofollow sponsored noopener"/i.test(attrs)) {
        errors.push(`${rel}: Amazon link missing rel="nofollow sponsored noopener" -> ${href}`);
      }
      if (!/target="_blank"/i.test(attrs)) {
        errors.push(`${rel}: Amazon link missing target="_blank" -> ${href}`);
      }
    } else if (href.startsWith("/") && !href.startsWith("//")) {
      const cleanPath = href.split("#")[0].split("?")[0];
      let targetFile;
      if (cleanPath === "/") targetFile = path.join(ROOT, "index.html");
      else if (cleanPath.endsWith("/")) targetFile = path.join(ROOT, cleanPath.slice(1), "index.html");
      else targetFile = path.join(ROOT, cleanPath.slice(1));

      if (!fs.existsSync(targetFile)) {
        errors.push(`${rel}: broken internal link "${href}" (missing ${path.relative(ROOT, targetFile)})`);
      }
    }
  }
}

// 8. Validate products.json rules
const products = JSON.parse(fs.readFileSync(path.join(ROOT, "data/products.json"), "utf8"));
if (products.length !== 20) errors.push(`products.json: expected 20 products, found ${products.length}`);
const catCounts = {};
const brandCounts = {};
for (const p of products) {
  catCounts[p.categorySlug] = (catCounts[p.categorySlug] || 0) + 1;
  brandCounts[p.brand] = (brandCounts[p.brand] || 0) + 1;
  if (!/^[A-Z0-9]{10}$/.test(p.asin)) errors.push(`products.json: invalid ASIN ${p.asin} on ${p.slug}`);
  if (!("amazon_image_html" in p)) errors.push(`products.json: missing amazon_image_html field on ${p.slug}`);
  if (p.affiliateUrl !== `https://www.amazon.com/dp/${p.asin}?tag=${SITE_CONFIG.AMAZON_TAG}`) {
    errors.push(`products.json: affiliateUrl mismatch on ${p.slug}`);
  }
}
for (const [cat, count] of Object.entries(catCounts)) {
  if (count !== 4) errors.push(`products.json: category ${cat} has ${count} products (expected 4)`);
}
for (const [brand, count] of Object.entries(brandCounts)) {
  if (count > 2) errors.push(`products.json: brand ${brand} appears ${count} times (max 2)`);
}

// 9. Validate 12 Markdown article word counts
const contentFiles = fs.readdirSync(path.join(ROOT, "content")).filter((f) => f.endsWith(".md"));
if (contentFiles.length !== 12) errors.push(`content/: expected 12 articles, found ${contentFiles.length}`);
for (const cf of contentFiles) {
  const raw = fs.readFileSync(path.join(ROOT, "content", cf), "utf8").replace(/\r\n/g, "\n");
  const body = raw.slice(raw.indexOf("\n---\n", 4) + 5);
  const words = body.split(/\s+/).filter(Boolean).length;
  console.log(`  Article ${cf}: ${words} words`);
  if (words < 900 || words > 1450) {
    warnings.push(`Article ${cf} has ${words} words (target 900-1400)`);
  }
}

// 10. Verify required GitHub Pages root files
for (const reqFile of ["CNAME", ".nojekyll", "404.html", "robots.txt", "sitemap.xml", "favicon.svg", "internal/keywords.md", ".github/workflows/deploy.yml"]) {
  if (!fs.existsSync(path.join(ROOT, reqFile))) {
    errors.push(`Missing required file: ${reqFile}`);
  }
}

console.log(`\nSummary: ${htmlFiles.length} HTML pages checked, ${totalAffiliateLinks} Amazon affiliate links verified.`);
if (warnings.length) {
  console.log("\nWarnings:");
  warnings.forEach((w) => console.log("  [WARN]", w));
}
if (errors.length) {
  console.error("\nERRORS FOUND:");
  errors.forEach((e) => console.error("  [FAIL]", e));
  process.exit(1);
}
console.log("\nALL CHECKS PASSED WITH ZERO ERRORS!");
