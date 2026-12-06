#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG } from "../config/site.config.js";
import {
  DEFAULT_PRICING_STATE_PATH,
  loadPricingState,
  resolveProductPricingView,
} from "./pricing/price-sync-service.mjs";
import { BLOGGER_CACHE_PATH, loadBloggerCache } from "./sync-blogger.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const outArgIdx = args.indexOf("--out");
const OUT_DIR = outArgIdx !== -1 && args[outArgIdx + 1]
  ? path.resolve(ROOT, args[outArgIdx + 1])
  : ROOT;

const EDITORIAL_CATEGORIES = [
  { slug: "cat-care", name: "Cat Care", icon: "heart" },
  { slug: "cat-health", name: "Cat Health", icon: "shield" },
  { slug: "cat-nutrition", name: "Cat Nutrition", icon: "droplet" },
  { slug: "cat-behaviour", name: "Cat Behaviour", icon: "spark" },
  { slug: "cat-breeds", name: "Cat Breeds", icon: "cat" },
  { slug: "funny-cats", name: "Funny Cats", icon: "smile" },
  { slug: "cat-facts", name: "Cat Facts", icon: "book" },
];

const STORE_CATEGORIES = [
  { slug: "cat-toys", name: "Cat Toys" },
  { slug: "cat-beds-and-furniture", name: "Cat Beds and Furniture" },
  { slug: "feeding-and-nutrition", name: "Feeding and Nutrition" },
  { slug: "grooming", name: "Grooming" },
  { slug: "health-and-hygiene", name: "Health and Hygiene" },
  { slug: "accessories", name: "Accessories" },
  { slug: "travel-and-safety", name: "Travel and Safety" },
];

const HERO_IMAGE = {
  url: "https://images.pexels.com/photos/4591052/pexels-photo-4591052.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  alt: "Expressive close-up portrait of a warm-eyed curious tabby cat",
  credit: "Photo by Rooban babu V B on Pexels",
  sourceUrl: "https://www.pexels.com/photo/close-up-photo-of-cat-4591052/",
};

const FALLBACK_STORY_IMAGE = {
  url: "https://images.pexels.com/photos/236606/pexels-photo-236606.jpeg?auto=compress&cs=tinysrgb&h=650&w=940",
  alt: "Cozy gray indoor cat relaxing peacefully on a bed",
  credit: "Photo by Pixabay on Pexels",
  sourceUrl: "https://www.pexels.com/photo/gray-cat-lying-on-bed-236606/",
};

const ICONS = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  moon: '<svg data-icon-moon width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  sun: '<svg data-icon-sun width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  external: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>',
  droplet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  spark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
  cat: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>',
  smile: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  bag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
  prodToys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 8.5c2 2 5 2 7 0"/><path d="M8.5 15.5c2-2 5-2 7 0"/><circle cx="12" cy="12" r="2"/></svg>',
  prodBeds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14c0-4 3.5-7 9-7s9 3 9 7v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3Z"/><path d="M7 15c1.5-1.2 3.2-1.8 5-1.8s3.5.6 5 1.8"/></svg>',
  prodFeeding: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s4.5 5 4.5 8.5a4.5 4.5 0 0 1-9 0C7.5 8 12 3 12 3Z"/><path d="M4 18h16"/><path d="M6 21h12"/></svg>',
  prodGrooming: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="7" rx="2"/><path d="M7 11v5"/><path d="M10.3 11v5"/><path d="M13.7 11v5"/><path d="M17 11v5"/><path d="M9 20h6"/></svg>',
};

function storeIcon(storeSlug) {
  if (storeSlug === "cat-toys") return ICONS.prodToys;
  if (storeSlug === "cat-beds-and-furniture") return ICONS.prodBeds;
  if (storeSlug === "feeding-and-nutrition") return ICONS.prodFeeding;
  return ICONS.prodGrooming;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function slugify(text) {
  return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function writeOut(relPath, content) {
  const full = path.join(OUT_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function formatDateReadable(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

/* ---- Frontmatter & Markdown Parser ---- */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) return { data: {}, body: normalized };
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) return { data: {}, body: normalized };

  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data = {};
  let currentKey = null;
  let currentFaqObj = null;

  for (const line of fmText.split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("  - q:")) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      currentFaqObj = { q: line.slice(6).trim().replace(/^["']|["']$/g, ""), a: "" };
      data[currentKey].push(currentFaqObj);
      continue;
    }
    if (line.startsWith("    a:") && currentFaqObj) {
      currentFaqObj.a = line.slice(6).trim().replace(/^["']|["']$/g, "");
      continue;
    }
    if (line.startsWith("  - ") && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(line.slice(4).trim().replace(/^["']|["']$/g, ""));
      currentFaqObj = null;
      continue;
    }
    const sepIdx = line.indexOf(":");
    if (sepIdx !== -1) {
      currentKey = line.slice(0, sepIdx).trim();
      const val = line.slice(sepIdx + 1).trim();
      currentFaqObj = null;
      if (val === "[]") data[currentKey] = [];
      else if (val === "true") data[currentKey] = true;
      else if (val === "false") data[currentKey] = false;
      else if (val !== "") data[currentKey] = val.replace(/^["']|["']$/g, "");
      else data[currentKey] = [];
    }
  }
  return { data, body };
}

function renderInline(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const isExt = /^https?:\/\//i.test(href) && !href.startsWith(SITE_CONFIG.SITE_URL);
    if (isExt) {
      const rel = href.includes("amazon.com") ? "nofollow sponsored noopener" : "noopener noreferrer";
      return `<a href="${href}" rel="${rel}" target="_blank">${label}</a>`;
    }
    return `<a href="${href}">${label}</a>`;
  });
  return out;
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  const toc = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const hMatch = line.match(/^(#{2,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const rawTitle = hMatch[2].trim();
      const id = slugify(rawTitle);
      if (level === 2) toc.push({ id, title: rawTitle });
      html.push(`<h${level} id="${id}">${renderInline(rawTitle)}</h${level}>`);
      i++;
      continue;
    }

    if (line.trim().startsWith("|") && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const parseRow = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      html.push(
        `<div class="table-wrap" role="region" aria-label="Comparison table" tabindex="0"><table><thead><tr>${headers.map((h) => `<th scope="col">${renderInline(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${renderInline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
      );
      continue;
    }

    if (line.trim().startsWith("> ")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        qLines.push(lines[i].trim().slice(2));
        i++;
      }
      html.push(`<blockquote><p>${renderInline(qLines.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^-\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^-\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^-\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{2,4}\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith("|") &&
      !/^-\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("> ")
    ) {
      pLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${renderInline(pLines.join(" "))}</p>`);
  }

  return { html: html.join("\n"), toc };
}

/* ---- Reusable UI Components ---- */
function renderDisclosureBar(compact = false) {
  return `<aside class="disclosure-bar" aria-label="Affiliate disclosure">
  <div><strong>Affiliate Notice:</strong> ${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} ${compact ? "Catastrophy links to third-party retailers and does not manufacture or sell these products directly." : "Prices and availability are verified via Amazon when available, or linked directly so you can check live details."}</div>
  <a href="/disclaimer.html">Full disclosure</a>
</aside>`;
}

function renderPricingBadge(pricing) {
  if (pricing.isVerified && pricing.formattedPrice) {
    const discountHtml = pricing.verifiedDiscountPercent
      ? `<span class="price-list-strike">${escapeHtml(pricing.formattedListPrice)}</span><span class="pill pill-teal">Save ${pricing.verifiedDiscountPercent}%</span>`
      : "";
    const updatedShort = pricing.lastVerifiedAt ? pricing.lastVerifiedAt.slice(0, 16).replace("T", " ") + " UTC" : "";
    return `<div class="price-box">
      <span class="price-verified">${escapeHtml(pricing.formattedPrice)} <small style="font-size:0.7em;font-weight:600;color:var(--ink-secondary);">USD</small></span>
      ${discountHtml}
      <span class="price-timestamp">${escapeHtml(pricing.availability || "In Stock")} &middot; Verified ${escapeHtml(updatedShort)}</span>
    </div>`;
  }
  return `<div class="price-box">
    <span class="price-fallback">${escapeHtml(pricing.fallbackLabel)}</span>
    <span class="price-timestamp">Amazon.com (United States &middot; USD)</span>
  </div>`;
}

function renderProductVisual(product, pricing, includeFav = true) {
  const badgeHtml = product.badge
    ? `<span class="pill ${product.badge === "Top Pick" ? "pill-teal" : "pill-orange"} product-visual-badge">${escapeHtml(product.badge)}</span>`
    : "";
  const favHtml = includeFav
    ? `<button type="button" class="fav-toggle" data-fav-slug="${product.slug}" data-fav-name="${escapeHtml(product.name)}" aria-pressed="false" aria-label="Save ${escapeHtml(product.name)} to favorites">${ICONS.heart}</button>`
    : "";

  if (pricing.apiImageUrl) {
    return `<div class="product-visual">
      ${badgeHtml}
      ${favHtml}
      <img class="api-product-img" src="${escapeHtml(pricing.apiImageUrl)}" alt="${escapeHtml(product.name)}" loading="lazy" width="320" height="240">
    </div>`;
  }

  if (product.amazon_image_html && product.amazon_image_html.trim()) {
    return `<div class="product-visual">${badgeHtml}${favHtml}${product.amazon_image_html}</div>`;
  }

  return `<div class="product-visual">
    <!-- TODO: Authorized PA-API product image loads automatically when synced, or paste SiteStripe HTML into data/products.json ("amazon_image_html") for ASIN ${product.asin} -->
    ${badgeHtml}
    ${favHtml}
    <div class="product-visual-icon">${storeIcon(product.storeCategorySlug)}</div>
    <span class="product-visual-brand">${escapeHtml(product.brand)}</span>
    <span style="font-size:0.78rem;color:var(--ink-secondary);margin-top:4px;">${escapeHtml(product.storeCategory)}</span>
  </div>`;
}

function renderProductCard(product, pricing, idx = 0, compactPreview = false) {
  const searchHay = [product.name, product.brand, product.storeCategory, ...product.bestFor, product.verdict].join(" ");
  const verifiedNum = pricing.isVerified && pricing.currentPrice ? pricing.currentPrice : 0;

  return `<article class="card" data-product-card data-cat="${product.storeCategorySlug}" data-tier="${product.priceTier}" data-verified-price="${verifiedNum}" data-slug="${product.slug}" data-name="${escapeHtml(product.name)}" data-index="${idx}" data-search="${escapeHtml(searchHay)}">
  ${renderProductVisual(product, pricing, !compactPreview)}
  <div class="card-body">
    <div class="card-meta">
      <span class="pill pill-neutral">${escapeHtml(product.storeCategory)}</span>
      <span>${escapeHtml(product.brand)}</span>
    </div>
    <h3 class="card-title"><a href="/products/${product.slug}.html">${escapeHtml(product.name)}</a></h3>
    <p class="card-excerpt">${escapeHtml(product.verdict)}</p>
    ${compactPreview ? "" : renderPricingBadge(pricing)}
    <div class="card-footer">
      ${compactPreview
        ? `<a class="btn btn-secondary btn-sm btn-block" href="/products/${product.slug}.html">View Product ${ICONS.arrow}</a>`
        : `<a class="btn btn-primary btn-sm btn-block" href="${pricing.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">View on Amazon ${ICONS.external}</a>
           <a class="btn btn-secondary btn-sm btn-block" href="/products/${product.slug}.html">Product Details</a>`}
    </div>
  </div>
</article>`;
}

function renderStoryCard(story, { hidden = false, headingTag = "h3" } = {}) {
  const extAttrs = story.isExternal ? ' rel="noopener noreferrer" target="_blank"' : "";
  const hiddenAttrs = hidden ? ' data-story-hidden="true" style="display:none;"' : "";
  const catSlug = slugify(story.category);
  const searchHay = [story.title, story.category, story.excerpt].join(" ");

  return `<article class="card" data-story-card data-story-cat="${catSlug}" data-search="${escapeHtml(searchHay)}"${hiddenAttrs}>
  <a class="card-media" href="${story.url}"${extAttrs} tabindex="-1" aria-hidden="true">
    <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.imageAlt)}" loading="lazy" width="640" height="400">
  </a>
  <div class="card-body">
    <div class="card-meta">
      <span class="pill pill-orange">${escapeHtml(story.category)}</span>
      <time datetime="${escapeHtml(story.publishedDate)}">${escapeHtml(formatDateReadable(story.publishedDate))}</time>
    </div>
    <${headingTag} class="card-title"><a href="${story.url}"${extAttrs}>${escapeHtml(story.title)}</a></${headingTag}>
    <p class="card-excerpt">${escapeHtml(story.excerpt)}</p>
    <div class="card-footer">
      <a class="btn btn-soft btn-sm" href="${story.url}"${extAttrs}>Read Story ${story.isExternal ? ICONS.external : ICONS.arrow}</a>
    </div>
  </div>
</article>`;
}

function renderLayout({
  title,
  description,
  canonicalPath,
  navActive = "",
  ogType = "website",
  ogImage = HERO_IMAGE.url,
  noindex = false,
  jsonLd = [],
  bodyClass = "",
  stickyBarHtml = "",
  content,
}) {
  const canonicalUrl = `${SITE_CONFIG.SITE_URL}${canonicalPath}`;
  const fullTitle = title === SITE_CONFIG.SITE_NAME
    ? `${SITE_CONFIG.SITE_NAME} — ${SITE_CONFIG.SITE_TAGLINE}`
    : `${title} | ${SITE_CONFIG.SITE_NAME}`;

  const navItems = [
    { id: "home", label: "Home", href: "/", isStore: false },
    { id: "stories", label: "Stories", href: "/stories/", isStore: false },
    { id: "cat-care", label: "Cat Care", href: "/stories/?category=cat-care", isStore: false },
    { id: "breeds", label: "Breeds", href: "/stories/?category=cat-breeds", isStore: false },
    { id: "store", label: "Cat Store", href: "/store/", isStore: true },
    { id: "about", label: "About", href: "/about.html", isStore: false },
  ];

  const jsonLdScripts = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join("\n  ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${noindex ? '<meta name="robots" content="noindex, nofollow">' : ""}
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta name="theme-color" content="#FFF9F0">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.SITE_NAME)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400&display=swap" rel="stylesheet">
  <script>
    (function(){try{var t=localStorage.getItem("catastrophy_theme");if(t==="dark"||(!t&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}})();
  </script>
  <link rel="stylesheet" href="/assets/css/main.css">
  ${jsonLdScripts}
</head>
<body class="${bodyClass}">
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="/">
        <img class="brand-logo" src="/favicon.svg" alt="" width="40" height="40">
        <span>${escapeHtml(SITE_CONFIG.SITE_NAME)}</span>
      </a>

      <nav class="primary-nav" aria-label="Main navigation">
        ${navItems.map((n) => `<a class="nav-link${n.isStore ? " nav-link-store" : ""}" href="${n.href}"${navActive === n.id ? ' aria-current="page"' : ""}>${n.isStore ? `${ICONS.bag}&nbsp;` : ""}${n.label}</a>`).join("")}
      </nav>

      <div class="header-actions">
        <button id="open-search" type="button" class="icon-btn" aria-label="Search stories and Cat Store">
          ${ICONS.search}
          <span class="sr-only">Search</span>
        </button>
        <button id="open-favorites" type="button" class="icon-btn" aria-label="Open saved store items">
          ${ICONS.heart}
          <span id="fav-count" class="badge-count" data-count="0" aria-live="polite">0</span>
        </button>
        <button id="theme-toggle" type="button" class="icon-btn" aria-pressed="false" aria-label="Switch to dark mode">
          ${ICONS.moon}${ICONS.sun}
        </button>
        <button id="mobile-menu-toggle" type="button" class="icon-btn mobile-menu-btn" aria-expanded="false" aria-controls="mobile-drawer" aria-label="Open navigation menu">
          ${ICONS.menu}
        </button>
      </div>
    </div>

    <div id="mobile-drawer" class="mobile-drawer">
      <nav class="mobile-drawer-links" aria-label="Mobile navigation">
        ${navItems.map((n) => `<a class="nav-link" href="${n.href}"${navActive === n.id ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
        <a class="nav-link" href="/contact.html"${navActive === "contact" ? ' aria-current="page"' : ""}>Contact</a>
      </nav>
    </div>
  </header>

  <main id="main-content">
    ${content}
  </main>

  ${stickyBarHtml}

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a class="brand-link" href="/" style="margin-bottom:10px;">
            <img class="brand-logo" src="/favicon.svg" alt="" width="34" height="34">
            <span>${escapeHtml(SITE_CONFIG.SITE_NAME)}</span>
          </a>
          <p style="font-size:0.92rem;color:var(--ink-secondary);max-width:34ch;">A warm, curious cat lifestyle magazine sharing stories, feline care guides, and a thoughtfully curated Cat Store.</p>
          <p style="font-size:0.86rem;margin-top:10px;">
            <a href="${escapeHtml(SITE_CONFIG.SOCIAL_FACEBOOK)}" rel="noopener noreferrer" target="_blank">Follow Catastrophy on Facebook ${ICONS.external}</a>
          </p>
        </div>
        <div>
          <h2 class="footer-heading">Magazine</h2>
          <ul class="footer-links">
            <li><a href="/stories/">All Stories</a></li>
            <li><a href="/stories/?category=cat-care">Cat Care</a></li>
            <li><a href="/stories/?category=cat-breeds">Cat Breeds</a></li>
            <li><a href="/stories/?category=cat-behaviour">Cat Behaviour</a></li>
            <li><a href="/stories/?category=funny-cats">Funny Cats &amp; Facts</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-heading">Cat Store</h2>
          <ul class="footer-links">
            <li><a href="/store/">Browse Cat Store</a></li>
            <li><a href="/store/?category=cat-toys">Cat Toys</a></li>
            <li><a href="/store/?category=cat-beds-and-furniture">Beds &amp; Furniture</a></li>
            <li><a href="/store/?category=feeding-and-nutrition">Feeding &amp; Nutrition</a></li>
            <li><a href="/quiz.html">Product Finder Quiz</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-heading">About &amp; Policies</h2>
          <ul class="footer-links">
            <li><a href="/about.html">About Catastrophy</a></li>
            <li><a href="/contact.html">Contact</a></li>
            <li><a href="/privacy-policy.html">Privacy Policy</a></li>
            <li><a href="/terms.html">Terms of Service</a></li>
            <li><a href="/disclaimer.html">Affiliate Disclosure</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-disclosure">
        <strong>Disclosure:</strong> ${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} Editorial articles are written for everyday cat enthusiasts and do not replace licensed veterinary care. Stock photography is transparently credited to its creators. <a href="/disclaimer.html">Read full affiliate disclosure</a>.
      </div>

      <div class="footer-bottom">
        <span>&copy; ${SITE_CONFIG.COPYRIGHT_YEAR} ${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}). All rights reserved.</span>
        <span>Updated ${SITE_CONFIG.LAST_UPDATED}</span>
      </div>
    </div>
  </footer>

  <!-- Search Modal -->
  <div id="search-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="search-modal-title">
    <div class="modal-panel">
      <div class="modal-head">
        <h2 id="search-modal-title" style="margin:0;font-size:1.3rem;">Search Catastrophy</h2>
        <button id="close-search" type="button" class="icon-btn" aria-label="Close search">${ICONS.close}</button>
      </div>
      <label for="global-search-input" class="sr-only">Search stories and products</label>
      <input id="global-search-input" type="search" class="input" style="width:100%;" placeholder="Search cat stories, breeds, care tips, or store items...">
      <ul id="global-search-results" class="search-results" aria-live="polite"></ul>
    </div>
  </div>

  <!-- Saved Favorites Modal -->
  <div id="favorites-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="favorites-modal-title">
    <div class="modal-panel">
      <div class="modal-head">
        <h2 id="favorites-modal-title" style="margin:0;font-size:1.3rem;">Saved Cat Store Shortlist</h2>
        <button id="close-favorites" type="button" class="icon-btn" aria-label="Close saved list">${ICONS.close}</button>
      </div>
      <p style="font-size:0.88rem;color:var(--ink-secondary);margin-bottom:10px;">Saved locally in your browser so you can revisit items anytime.</p>
      <ul id="favorites-list" class="search-results" aria-live="polite"></ul>
    </div>
  </div>

  <!-- Lightweight Privacy Notice -->
  <aside id="cookie-banner" class="cookie-banner" aria-label="Cookie and storage notice">
    <p style="margin:0;color:var(--ink-secondary);"><strong style="color:var(--ink);">Warm &amp; privacy-friendly:</strong> We only use browser storage for your theme and saved store items. Outbound Amazon links use Amazon Associates cookies. <a href="/privacy-policy.html">Privacy Policy</a></p>
    <div style="display:flex;justify-content:flex-end;">
      <button id="cookie-accept" type="button" class="btn btn-primary btn-sm">Got it</button>
    </div>
  </aside>

  <script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}

/* ---- Build Pipeline ---- */
function build() {
  console.log(`Building Catastrophy Magazine & Cat Store into: ${OUT_DIR}`);

  // 1. Load products & evaluate Amazon US pricing state with stale-price protection
  const productsPath = path.join(ROOT, "data", "products.json");
  const rawProducts = JSON.parse(fs.readFileSync(productsPath, "utf8"));
  const pricingState = loadPricingState(DEFAULT_PRICING_STATE_PATH);
  const nowMs = Date.now();

  const products = rawProducts.map((p) => {
    const pricing = resolveProductPricingView(p, pricingState, nowMs);
    return {
      ...p,
      pricing,
      affiliateUrl: pricing.affiliateUrl,
    };
  });
  const productBySlug = new Map(products.map((p) => [p.slug, p]));

  // 2. Load local Markdown editorial stories
  const contentDir = path.join(ROOT, "content");
  const localStories = fs.readdirSync(contentDir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const rendered = renderMarkdown(body);
      const wordCount = body.split(/\s+/).filter(Boolean).length;
      const slug = data.slug || file.replace(/\.md$/, "");
      return {
        id: slug,
        slug,
        source: "editorial",
        isExternal: false,
        url: `/guides/${slug}.html`,
        canonicalUrl: `${SITE_CONFIG.SITE_URL}/guides/${slug}.html`,
        title: data.title,
        excerpt: data.description,
        category: data.category || "Cat Care",
        type: data.type || "Story",
        keyword: data.keyword || "",
        publishedDate: data.publishedDate || data.lastReviewed || SITE_CONFIG.LAST_UPDATED,
        lastReviewed: data.lastReviewed || SITE_CONFIG.LAST_UPDATED,
        readingTime: Number(data.readingTime || Math.max(4, Math.round(wordCount / 180))),
        image: data.image || FALLBACK_STORY_IMAGE.url,
        imageAlt: data.imageAlt || `${data.title} — Catastrophy`,
        imageCredit: data.imageCredit || FALLBACK_STORY_IMAGE.credit,
        imageSourceUrl: data.imageSourceUrl || FALLBACK_STORY_IMAGE.sourceUrl,
        hasAffiliateLinks: data.hasAffiliateLinks !== false && (Array.isArray(data.featuredProducts) && data.featuredProducts.length > 0),
        quickVerdict: data.quickVerdict || "",
        featuredProducts: Array.isArray(data.featuredProducts) ? data.featuredProducts : [],
        relatedGuides: Array.isArray(data.relatedGuides) ? data.relatedGuides : [],
        faq: Array.isArray(data.faq) ? data.faq : [],
        html: rendered.html,
        toc: rendered.toc,
        wordCount,
      };
    });

  // 3. Merge cached Catastrophy Blogger stories (deduplicated; preserving Blogger canonical URLs)
  const bloggerCache = loadBloggerCache(BLOGGER_CACHE_PATH);
  const seenKeys = new Set();
  const mergedStories = [];

  for (const bp of bloggerCache.posts || []) {
    const key = bp.canonicalUrl || bp.title.toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    mergedStories.push({
      ...bp,
      isExternal: true,
      url: bp.canonicalUrl,
      image: bp.image || FALLBACK_STORY_IMAGE.url,
      imageAlt: bp.imageAlt || `${bp.title} — Catastrophy`,
    });
  }

  for (const ls of localStories) {
    const key = ls.title.toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    mergedStories.push(ls);
  }

  mergedStories.sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate)));
  const localStoryBySlug = new Map(localStories.map((s) => [s.slug, s]));

  // 4. Write static assets & JSON indexes
  writeOut("assets/css/main.css", fs.readFileSync(path.join(ROOT, "src/styles/main.css"), "utf8"));
  writeOut("assets/js/site.js", fs.readFileSync(path.join(ROOT, "src/scripts/site.js"), "utf8"));
  writeOut(".nojekyll", "");
  writeOut("CNAME", `${SITE_CONFIG.DOMAIN}\n`);
  if (OUT_DIR !== ROOT) {
    writeOut("favicon.svg", fs.readFileSync(path.join(ROOT, "favicon.svg"), "utf8"));
  }

  writeOut(
    "assets/data/stories-feed.json",
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      bloggerStatus: bloggerCache.status,
      totalStories: mergedStories.length,
      stories: mergedStories.map((s) => ({
        slug: s.slug,
        source: s.source,
        title: s.title,
        excerpt: s.excerpt,
        category: s.category,
        publishedDate: s.publishedDate,
        url: s.url,
        canonicalUrl: s.canonicalUrl,
        isExternal: s.isExternal,
        image: s.image,
        imageAlt: s.imageAlt,
      })),
    })
  );

  writeOut(
    "assets/data/search-index.json",
    JSON.stringify({
      stories: mergedStories.map((s) => ({
        slug: s.slug,
        title: s.title,
        category: s.category,
        excerpt: s.excerpt,
        publishedDate: s.publishedDate,
        url: s.url,
        isExternal: s.isExternal,
      })),
      products: products.map((p) => ({
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        storeCategory: p.storeCategory,
        storeCategorySlug: p.storeCategorySlug,
        priceTier: p.priceTier,
        badge: p.badge,
        bestFor: p.bestFor,
        verdict: p.verdict,
        quizProfile: p.quizProfile,
        formattedPrice: p.pricing.formattedPrice,
        currentPrice: p.pricing.currentPrice,
        affiliateUrl: p.pricing.affiliateUrl,
      })),
    })
  );

  const sitemapUrls = [];
  const registerUrl = (relUrl, priority = "0.7", changefreq = "monthly") => {
    sitemapUrls.push({ loc: `${SITE_CONFIG.SITE_URL}${relUrl}`, lastmod: SITE_CONFIG.LAST_UPDATED, priority, changefreq });
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_CONFIG.SITE_NAME,
    url: SITE_CONFIG.SITE_URL,
    logo: `${SITE_CONFIG.SITE_URL}/favicon.svg`,
    sameAs: [SITE_CONFIG.SOCIAL_FACEBOOK],
  };

  /* ---- PAGE 1: MAGAZINE HOMEPAGE (EXACT PHASE 3 HIERARCHY) ---- */
  const featuredStory = mergedStories[0] || null;
  const freshPool = mergedStories.slice(1);
  const leadStory = freshPool[0] || null;
  const supportingStories = freshPool.slice(1, 3);
  const gridStories = freshPool.slice(3);

  // Compact 4-item curated store preview across diverse categories
  const storePreviewSlugs = [
    "catstages-tower-of-tracks",
    "smartcat-ultimate-scratching-post",
    "kh-ez-mount-window-bed",
    "veken-stainless-steel-cat-water-fountain",
  ];
  const storePreviewProducts = storePreviewSlugs.map((s) => productBySlug.get(s)).filter(Boolean);

  // Live category counts from published stories
  const catCounts = new Map();
  for (const s of mergedStories) {
    const k = slugify(s.category);
    catCounts.set(k, (catCounts.get(k) || 0) + 1);
  }

  const featuredStoryHtml = featuredStory
    ? `<article class="featured-story">
        <a class="featured-story-media" href="${featuredStory.url}"${featuredStory.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""}>
          <img src="${escapeHtml(featuredStory.image)}" alt="${escapeHtml(featuredStory.imageAlt)}" loading="lazy" width="760" height="475">
        </a>
        <div class="featured-story-body">
          <div class="card-meta" style="margin-bottom:12px;">
            <span class="pill pill-orange">${escapeHtml(featuredStory.category)}</span>
            <time datetime="${escapeHtml(featuredStory.publishedDate)}">${escapeHtml(formatDateReadable(featuredStory.publishedDate))}</time>
          </div>
          <h2 style="margin-bottom:12px;"><a style="color:var(--ink);text-decoration:none;" href="${featuredStory.url}"${featuredStory.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""}>${escapeHtml(featuredStory.title)}</a></h2>
          <p class="card-excerpt" style="font-size:1.02rem;margin-bottom:20px;">${escapeHtml(featuredStory.excerpt)}</p>
          <div>
            <a class="btn btn-primary" href="${featuredStory.url}"${featuredStory.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""}>Read Story ${ICONS.arrow}</a>
          </div>
        </div>
      </article>`
    : `<div class="quiz-box" style="text-align:center;">
        <h2>Fresh Stories Are On Their Way</h2>
        <p class="section-sub" style="margin:0 auto;">We are curating new feline stories right now. Check back shortly or explore our Cat Store.</p>
      </div>`;

  const homeContent = `
  <!-- 2. HERO SECTION -->
  <section class="mag-hero">
    <div class="container mag-hero-grid">
      <div>
        <span class="pill pill-orange" style="margin-bottom:14px;">Cat Lifestyle Magazine</span>
        <h1>A little more purr in your day.</h1>
        <p class="mag-hero-lead">Warm stories, everyday cat behaviour decoded, gentle care guides, and curious discoveries from the feline world—built for people who adore life with cats.</p>
        <div class="mag-hero-actions">
          <a class="btn btn-primary" href="/stories/">Explore Stories ${ICONS.arrow}</a>
          <a class="btn btn-secondary" href="/store/">Discover the Cat Store</a>
        </div>
      </div>
      <figure class="hero-photo-frame" style="margin:0;">
        <img src="${escapeHtml(HERO_IMAGE.url)}" alt="${escapeHtml(HERO_IMAGE.alt)}" width="940" height="650" fetchpriority="high">
        <figcaption class="photo-credit">
          <span>Catastrophy Magazine</span>
          <a href="${escapeHtml(HERO_IMAGE.sourceUrl)}" rel="noopener noreferrer" target="_blank">${escapeHtml(HERO_IMAGE.credit)}</a>
        </figcaption>
      </figure>
    </div>
  </section>

  <!-- 3. FEATURED STORY -->
  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="pill pill-blush" style="margin-bottom:8px;">Featured Story</span>
          <h2 style="margin-bottom:0;">Editor's Latest Pick</h2>
        </div>
        <a class="btn btn-secondary btn-sm" href="/stories/">All Stories</a>
      </div>
      ${featuredStoryHtml}
    </div>
  </section>

  <!-- 4. LATEST ARTICLES SECTION -->
  <section class="section section-cream">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Fresh from the cat world</h2>
          <p class="section-sub">Daily cat reads, breed spotlights, fun feline quirks, and practical indoor care stories.</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="/stories/">Browse Archive</a>
      </div>

      ${leadStory ? `
      <div class="mag-lead-grid">
        ${renderStoryCard(leadStory, { headingTag: "h3" })}
        <div class="mag-supporting-stack">
          ${supportingStories.map((s) => `
            <article class="story-row-card">
              <a href="${s.url}"${s.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""} tabindex="-1" aria-hidden="true">
                <img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.imageAlt)}" loading="lazy" width="120" height="96">
              </a>
              <div>
                <div class="card-meta" style="margin-bottom:6px;">
                  <span class="pill pill-orange" style="font-size:0.68rem;">${escapeHtml(s.category)}</span>
                  <time datetime="${escapeHtml(s.publishedDate)}">${escapeHtml(formatDateReadable(s.publishedDate))}</time>
                </div>
                <h3 style="font-size:1.05rem;margin:0 0 6px;"><a style="color:var(--ink);text-decoration:none;" href="${s.url}"${s.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""}>${escapeHtml(s.title)}</a></h3>
                <a style="font-size:0.86rem;font-weight:700;" href="${s.url}"${s.isExternal ? ' rel="noopener noreferrer" target="_blank"' : ""}>Read article &rarr;</a>
              </div>
            </article>`).join("")}
        </div>
      </div>` : ""}

      <div id="latest-stories-grid" class="grid-3">
        ${gridStories.map((s, idx) => renderStoryCard(s, { hidden: idx >= 6, headingTag: "h3" })).join("")}
      </div>

      ${gridStories.length > 6 ? `
      <div style="text-align:center;margin-top:28px;">
        <button id="load-more-stories" type="button" class="btn btn-secondary">Load More Stories</button>
      </div>` : ""}
    </div>
  </section>

  <!-- 5. CATEGORY DISCOVERY -->
  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Explore by Topic</h2>
          <p class="section-sub">Dive straight into the corners of feline life you are most curious about today.</p>
        </div>
      </div>
      <div class="cat-discovery-grid">
        ${EDITORIAL_CATEGORIES.filter((c) => (catCounts.get(c.slug) || 0) > 0).map((c) => {
          const count = catCounts.get(c.slug) || 0;
          return `<a class="cat-card" href="/stories/?category=${c.slug}">
            <span class="cat-card-icon">${ICONS[c.icon] || ICONS.cat}</span>
            <span class="cat-card-name">${escapeHtml(c.name)}</span>
            <span class="cat-card-count">${count} ${count === 1 ? "story" : "stories"}</span>
          </a>`;
        }).join("")}
      </div>
    </div>
  </section>

  <!-- 6. COMPACT FEATURED STORE PREVIEW -->
  <section class="section section-cream" aria-labelledby="store-preview-heading">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="pill pill-neutral" style="margin-bottom:8px;">From the Cat Store</span>
          <h2 id="store-preview-heading" style="margin-bottom:6px;">A little something for your feline friend.</h2>
          <p class="section-sub">Thoughtfully selected everyday essentials—kept neatly in our dedicated Cat Store whenever you need gear ideas.</p>
        </div>
        <a class="btn btn-primary" href="/store/">Explore Cat Store ${ICONS.arrow}</a>
      </div>

      <div class="grid-4">
        ${storePreviewProducts.map((p, idx) => renderProductCard(p, p.pricing, idx, true)).join("")}
      </div>

      ${renderDisclosureBar(true)}
    </div>
  </section>`;

  writeOut(
    "index.html",
    renderLayout({
      title: SITE_CONFIG.SITE_NAME,
      description: "A little more purr in your day — warm cat stories, feline behaviour, breed spotlights, care guides, and a separate curated Cat Store.",
      canonicalPath: "/",
      navActive: "home",
      jsonLd: [
        orgSchema,
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_CONFIG.SITE_NAME,
          url: SITE_CONFIG.SITE_URL,
        },
      ],
      content: homeContent,
    })
  );
  registerUrl("/", "1.0", "daily");

  /* ---- PAGE 2: STORIES DIRECTORY (/stories/ & /guides/ alias) ---- */
  const storiesIndexContent = `
  <section class="section-tight">
    <div class="container">
      <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Stories</li></ol></nav>
      <h1>Cat Stories, Care Guides &amp; Feline Discoveries</h1>
      <p class="section-sub" style="margin-bottom:20px;">Browse every published story across cat care, health, nutrition, behaviour, breeds, funny quirks, and everyday facts.</p>

      <div class="filter-bar" role="region" aria-label="Filter stories">
        <div class="chip-group" role="group" aria-label="Filter by topic">
          <button type="button" class="filter-chip" data-story-cat-btn="all" aria-pressed="true">All Topics (${mergedStories.length})</button>
          ${EDITORIAL_CATEGORIES.filter((c) => (catCounts.get(c.slug) || 0) > 0).map((c) =>
            `<button type="button" class="filter-chip" data-story-cat-btn="${c.slug}" aria-pressed="false">${escapeHtml(c.name)} (${catCounts.get(c.slug)})</button>`
          ).join("")}
        </div>
        <div class="filter-row">
          <label for="stories-search" class="sr-only">Search stories</label>
          <input id="stories-search" type="search" class="input input-grow" placeholder="Search stories by keyword (e.g. Ragdoll, whiskers, fountain, zoomies)...">
        </div>
      </div>

      <p id="stories-results-count" style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:16px;" aria-live="polite">Showing ${mergedStories.length} of ${mergedStories.length} published stories</p>

      <div id="stories-directory-grid" class="grid-3">
        ${mergedStories.map((s) => renderStoryCard(s, { headingTag: "h2" })).join("")}
      </div>

      <div id="stories-empty" class="quiz-box" style="display:none;text-align:center;margin-top:24px;">
        <h2>No matching stories found</h2>
        <p class="section-sub" style="margin:0 auto;">Try another topic chip or clear your search term.</p>
      </div>
    </div>
  </section>`;

  writeOut(
    "stories/index.html",
    renderLayout({
      title: "Cat Stories & Editorial Guides",
      description: "Read warm cat stories, breed profiles, behaviour insights, funny quirks, and indoor cat care guides on Catastrophy.",
      canonicalPath: "/stories/",
      navActive: "stories",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Stories", item: `${SITE_CONFIG.SITE_URL}/stories/` },
          ],
        },
      ],
      content: storiesIndexContent,
    })
  );
  registerUrl("/stories/", "0.9", "daily");

  // Keep /guides/ working seamlessly as canonical redirect/mirror to /stories/
  writeOut(
    "guides/index.html",
    renderLayout({
      title: "Cat Care Guides & Stories Archive",
      description: "Explore all published Catastrophy cat care guides, behaviour tips, breed features, and buying guides.",
      canonicalPath: "/stories/",
      navActive: "stories",
      content: storiesIndexContent,
    })
  );

  /* ---- PAGE 3: DEDICATED CAT STORE (/store/ + /shop.html compatibility) ---- */
  const storeCatCounts = new Map();
  for (const p of products) {
    storeCatCounts.set(p.storeCategorySlug, (storeCatCounts.get(p.storeCategorySlug) || 0) + 1);
  }
  const verifiedUsdCount = products.filter((p) => p.pricing.isVerified).length;

  const storeContent = `
  <section class="section-tight">
    <div class="container">
      <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Cat Store</li></ol></nav>
      <div class="section-head" style="margin-bottom:14px;">
        <div>
          <span class="pill pill-orange" style="margin-bottom:8px;">Amazon.com &middot; United States (USD)</span>
          <h1 style="margin-bottom:8px;">The Catastrophy Cat Store</h1>
          <p class="section-sub">Our curated shopping corner—separate from the magazine. Every listing links directly to Amazon.com (US), showing verified USD prices when available through Amazon's authorized API or a clean link to check live pricing.</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="/quiz.html">Try Product Finder Quiz</a>
      </div>

      ${renderDisclosureBar(false)}

      <div class="filter-bar" role="region" aria-label="Filter and sort Cat Store">
        <div class="chip-group" role="group" aria-label="Filter by store category">
          <button type="button" class="filter-chip" data-filter-cat="all" aria-pressed="true">All (${products.length})</button>
          ${STORE_CATEGORIES.map((c) => {
            const cnt = storeCatCounts.get(c.slug) || 0;
            return `<button type="button" class="filter-chip" data-filter-cat="${c.slug}" aria-pressed="false">${escapeHtml(c.name)} (${cnt})</button>`;
          }).join("")}
        </div>
        <div class="filter-row">
          <label for="store-search" class="sr-only">Search Cat Store products</label>
          <input id="store-search" type="search" class="input input-grow" placeholder="Search toys, beds, fountains, brands, or cat needs...">

          <label for="store-price-filter" class="sr-only">Filter by price range</label>
          <select id="store-price-filter" class="select">
            <option value="all">Price: All Ranges</option>
            <option value="under-25">Budget / Under $25</option>
            <option value="25-50">Mid-Range / $25–$50</option>
            <option value="50-plus">Premium / $50+</option>
            ${verifiedUsdCount > 0 ? '<option value="verified-only">Verified Live USD Only</option>' : ""}
          </select>

          <label for="store-sort" class="sr-only">Sort products</label>
          <select id="store-sort" class="select">
            <option value="featured">Sort: Curated Order</option>
            <option value="name">Name: A to Z</option>
            <option value="price-asc">Verified USD: Low to High</option>
            <option value="price-desc">Verified USD: High to Low</option>
          </select>

          <button id="store-fav-only" type="button" class="filter-chip" aria-pressed="false">Saved Only</button>
        </div>
      </div>

      <p id="store-results-count" style="font-size:0.9rem;color:var(--ink-secondary);margin-bottom:16px;" aria-live="polite">Showing ${products.length} of ${products.length} curated products</p>

      <div id="store-grid" class="grid-4">
        ${products.map((p, idx) => renderProductCard(p, p.pricing, idx, false)).join("")}
      </div>

      <div id="store-empty-state" class="quiz-box" style="display:none;text-align:center;margin-top:24px;">
        <h2>No items match that selection</h2>
        <p id="store-empty-message" class="section-sub" style="margin:0 auto 16px;">Try clearing your search or switching back to all store categories.</p>
        <button id="store-reset-filters" type="button" class="btn btn-primary btn-sm">Reset Filters</button>
      </div>
    </div>
  </section>`;

  const storeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Cat Store", item: `${SITE_CONFIG.SITE_URL}/store/` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Catastrophy Cat Store — Curated Amazon US Cat Essentials",
      numberOfItems: products.length,
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
        url: `${SITE_CONFIG.SITE_URL}/products/${p.slug}.html`,
      })),
    },
  ];

  writeOut(
    "store/index.html",
    renderLayout({
      title: "Cat Store — Curated Indoor Cat Supplies",
      description: "Browse Catastrophy's dedicated Cat Store across toys, beds & furniture, feeding, grooming, health & hygiene, and accessories on Amazon.com (US).",
      canonicalPath: "/store/",
      navActive: "store",
      jsonLd: storeJsonLd,
      content: storeContent,
    })
  );
  registerUrl("/store/", "0.9", "weekly");

  // Preserve /shop.html cleanly pointing canonical to /store/
  writeOut(
    "shop.html",
    renderLayout({
      title: "Cat Store — Curated Indoor Cat Supplies",
      description: "Browse Catastrophy's dedicated Cat Store with category filters, search, and direct Amazon.com (US) product links.",
      canonicalPath: "/store/",
      navActive: "store",
      content: storeContent,
    })
  );

  /* ---- 20 PRODUCT DETAIL PAGES ---- */
  for (const product of products) {
    const pricing = product.pricing;
    const relatedProds = products
      .filter((p) => p.slug !== product.slug && (p.storeCategorySlug === product.storeCategorySlug || p.categorySlug === product.categorySlug))
      .slice(0, 3);
    const linkedStories = (product.relatedGuides || []).map((s) => localStoryBySlug.get(s)).filter(Boolean);

    const stickyBar = `<div class="sticky-mobile-cta" role="region" aria-label="Quick Amazon link">
  <span class="sticky-mobile-cta-title">${escapeHtml(product.name)}</span>
  <a class="btn btn-primary btn-sm" style="flex-shrink:0;" href="${pricing.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">${pricing.isVerified && pricing.formattedPrice ? `${escapeHtml(pricing.formattedPrice)} · Amazon` : "View on Amazon"}</a>
</div>`;

    const productContent = `
    <section class="section-tight">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumbs">
            <li><a href="/">Home</a></li>
            <li><a href="/store/">Cat Store</a></li>
            <li><a href="/store/?category=${product.storeCategorySlug}">${escapeHtml(product.storeCategory)}</a></li>
            <li aria-current="page">${escapeHtml(product.name)}</li>
          </ol>
        </nav>

        ${renderDisclosureBar(false)}

        <div class="product-hero">
          <div class="product-detail-visual">
            ${renderProductVisual(product, pricing, true)}
          </div>

          <div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <span class="pill pill-orange">${escapeHtml(product.storeCategory)}</span>
              ${product.badge ? `<span class="pill pill-teal">${escapeHtml(product.badge)}</span>` : ""}
            </div>
            <h1>${escapeHtml(product.name)}</h1>
            <p style="font-size:0.94rem;color:var(--ink-secondary);margin-bottom:14px;">Brand: <strong>${escapeHtml(product.brand)}</strong> &middot; Sold via third-party retailer Amazon.com (US)</p>

            ${renderPricingBadge(pricing)}

            <div class="verdict-box">
              <div class="verdict-box-title">Editorial Overview</div>
              <p style="margin:0;">${escapeHtml(product.verdict)}</p>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
              <a class="btn btn-primary" href="${pricing.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">${pricing.isVerified ? "View on Amazon" : "Check current price on Amazon"} ${ICONS.external}</a>
              <button type="button" class="btn btn-secondary" data-fav-slug="${product.slug}" data-fav-name="${escapeHtml(product.name)}" aria-pressed="false">
                ${ICONS.heart} <span data-fav-label>Save</span>
              </button>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:0.86rem;margin-right:4px;align-self:center;">Best suited for:</strong>
              ${product.bestFor.map((tag) => `<span class="pill pill-neutral">${escapeHtml(tag)}</span>`).join("")}
            </div>
          </div>
        </div>

        <div class="prose" style="max-width:820px;">
          <h2>Why It Made Our Cat Store</h2>
          <p style="font-size:0.9rem;color:var(--ink-secondary);"><em>Transparency note: Catastrophy does not manufacture or directly sell this item. This summary is based on research of published manufacturer specifications, material durability patterns, and public owner feedback.</em></p>
          ${product.reviewBody.map((para) => `<p>${escapeHtml(para)}</p>`).join("\n")}

          <h2>Key Features</h2>
          <ul>
            ${product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
          </ul>

          <div class="pros-cons-grid">
            <div class="pros-box">
              <h3 style="margin-top:0;">Strengths</h3>
              <ul class="check-list">${product.pros.map((pro) => `<li>${escapeHtml(pro)}</li>`).join("")}</ul>
            </div>
            <div class="cons-box">
              <h3 style="margin-top:0;">Considerations</h3>
              <ul class="check-list">${product.cons.map((con) => `<li>${escapeHtml(con)}</li>`).join("")}</ul>
            </div>
          </div>

          <div class="pros-cons-grid">
            <div class="card" style="padding:20px;">
              <h3 style="margin-top:0;">Who It Is For</h3>
              <p style="margin:0;color:var(--ink-secondary);">${escapeHtml(product.whoItsFor)}</p>
            </div>
            <div class="card" style="padding:20px;">
              <h3 style="margin-top:0;">Who Should Skip It</h3>
              <p style="margin:0;color:var(--ink-secondary);">${escapeHtml(product.whoShouldSkip)}</p>
            </div>
          </div>
        </div>

        ${relatedProds.length ? `
        <section style="margin-top:44px;">
          <h2>Related Items in ${escapeHtml(product.storeCategory)}</h2>
          <div class="grid-3">
            ${relatedProds.map((rp, i) => renderProductCard(rp, rp.pricing, i, false)).join("")}
          </div>
        </section>` : ""}

        ${linkedStories.length ? `
        <section style="margin-top:44px;">
          <h2>Related Cat Stories &amp; Guides</h2>
          <div class="grid-3">
            ${linkedStories.map((st) => renderStoryCard(st, { headingTag: "h3" })).join("")}
          </div>
        </section>` : ""}
      </div>
    </section>`;

    const prodSchemas = [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Cat Store", item: `${SITE_CONFIG.SITE_URL}/store/` },
          { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_CONFIG.SITE_URL}/products/${product.slug}.html` },
        ],
      },
    ];

    // Add Product + Offer JSON-LD ONLY when a verified USD price is present from PA-API
    if (pricing.isVerified && pricing.currentPrice) {
      prodSchemas.push({
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        brand: { "@type": "Brand", name: product.brand },
        sku: product.asin,
        description: product.verdict,
        offers: {
          "@type": "Offer",
          url: pricing.affiliateUrl,
          priceCurrency: "USD",
          price: pricing.currentPrice.toFixed(2),
          availability: "https://schema.org/InStock",
        },
      });
    } else {
      prodSchemas.push({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: `${product.name} — Catastrophy Product Guide`,
        description: product.verdict,
        datePublished: SITE_CONFIG.LAST_UPDATED,
        dateModified: SITE_CONFIG.LAST_UPDATED,
        author: { "@type": "Organization", name: SITE_CONFIG.SITE_NAME },
        publisher: orgSchema,
      });
    }

    writeOut(
      `products/${product.slug}.html`,
      renderLayout({
        title: `${product.name} — Cat Store`,
        description: `${product.verdict} View features, strengths, considerations, and Amazon.com (US) link for the ${product.name}.`,
        canonicalPath: `/products/${product.slug}.html`,
        navActive: "store",
        ogType: "article",
        bodyClass: "has-sticky-bar",
        stickyBarHtml: stickyBar,
        jsonLd: prodSchemas,
        content: productContent,
      })
    );
    registerUrl(`/products/${product.slug}.html`, "0.75", "weekly");
  }

  /* ---- 15 EDITORIAL STORY PAGES (/guides/{slug}.html) ---- */
  for (const story of localStories) {
    const featured = (story.featuredProducts || []).map((s) => productBySlug.get(s)).filter(Boolean);
    const related = (story.relatedGuides || []).map((s) => localStoryBySlug.get(s)).filter(Boolean);
    const showAffiliateDisclosure = story.hasAffiliateLinks || featured.length > 0;

    const faqHtml = story.faq.length
      ? `<section id="faq" style="margin-top:40px;">
          <h2>Frequently Asked Questions</h2>
          <div class="faq-list">
            ${story.faq.map((f) => `<details class="faq-item"><summary>${escapeHtml(f.q)}</summary><div class="faq-answer">${escapeHtml(f.a)}</div></details>`).join("")}
          </div>
        </section>`
      : "";

    const tocItems = [...story.toc];
    if (featured.length) tocItems.push({ id: "featured-finds", title: "Featured Cat Store Finds" });
    if (story.faq.length) tocItems.push({ id: "faq", title: "Frequently Asked Questions" });

    const articleContent = `
    <section class="section-tight">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumbs">
            <li><a href="/">Home</a></li>
            <li><a href="/stories/">Stories</a></li>
            <li><a href="/stories/?category=${slugify(story.category)}">${escapeHtml(story.category)}</a></li>
            <li aria-current="page">${escapeHtml(story.title)}</li>
          </ol>
        </nav>

        <header style="max-width:860px;margin-bottom:20px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;">
            <a class="pill pill-orange" style="text-decoration:none;" href="/stories/?category=${slugify(story.category)}">${escapeHtml(story.category)}</a>
            <span style="font-size:0.86rem;color:var(--ink-secondary);">By <strong>Catastrophy Editorial</strong> &middot; Published <time datetime="${escapeHtml(story.publishedDate)}">${escapeHtml(formatDateReadable(story.publishedDate))}</time>${story.lastReviewed !== story.publishedDate ? ` &middot; Updated ${escapeHtml(formatDateReadable(story.lastReviewed))}` : ""} &middot; ${story.readingTime} min read</span>
          </div>
          <h1>${escapeHtml(story.title)}</h1>
          <p style="font-size:1.12rem;color:var(--ink-secondary);">${escapeHtml(story.excerpt)}</p>
        </header>

        ${showAffiliateDisclosure ? renderDisclosureBar(false) : ""}

        <div class="article-layout">
          <aside class="toc-box" aria-label="Table of contents">
            <h2 class="toc-title">In This Story</h2>
            <ul class="toc-list">
              ${tocItems.map((item) => `<li><a href="#${item.id}">${escapeHtml(item.title)}</a></li>`).join("")}
            </ul>
          </aside>

          <article class="prose">
            <figure class="article-hero-figure">
              <img src="${escapeHtml(story.image)}" alt="${escapeHtml(story.imageAlt)}" width="940" height="529" fetchpriority="high">
              <figcaption class="photo-credit">
                <span>Editorial photography</span>
                <a href="${escapeHtml(story.imageSourceUrl)}" rel="noopener noreferrer" target="_blank">${escapeHtml(story.imageCredit)}</a>
              </figcaption>
            </figure>

            ${story.quickVerdict ? `
            <div class="verdict-box">
              <div class="verdict-box-title">Quick Takeaway</div>
              <p style="margin:0;">${escapeHtml(story.quickVerdict)}</p>
            </div>` : ""}

            ${story.html}

            ${featured.length ? `
            <section id="featured-finds" style="margin-top:44px;">
              <h2>Mentioned Cat Store Picks</h2>
              <p style="font-size:0.9rem;color:var(--ink-secondary);">${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)}</p>
              <div class="grid-2">
                ${featured.map((p, i) => renderProductCard(p, p.pricing, i, false)).join("")}
              </div>
            </section>` : ""}

            ${faqHtml}

            <aside class="disclosure-bar" style="margin-top:32px;">
              <div><strong>Editorial &amp; Wellness Note:</strong> Catastrophy articles are informational and do not constitute veterinary advice. Always consult a licensed veterinarian for health, diet, or sudden behaviour concerns.</div>
            </aside>
          </article>
        </div>

        ${related.length ? `
        <section style="margin-top:48px;">
          <h2>Keep Reading</h2>
          <div class="grid-3">
            ${related.map((rs) => renderStoryCard(rs, { headingTag: "h3" })).join("")}
          </div>
        </section>` : ""}
      </div>
    </section>`;

    const schemas = [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Stories", item: `${SITE_CONFIG.SITE_URL}/stories/` },
          { "@type": "ListItem", position: 3, name: story.title, item: story.canonicalUrl },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: story.title,
        description: story.excerpt,
        image: story.image,
        datePublished: story.publishedDate,
        dateModified: story.lastReviewed,
        author: { "@type": "Organization", name: "Catastrophy Editorial" },
        publisher: orgSchema,
      },
    ];
    if (story.faq.length) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: story.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }

    writeOut(
      `guides/${story.slug}.html`,
      renderLayout({
        title: story.title,
        description: story.excerpt,
        canonicalPath: `/guides/${story.slug}.html`,
        navActive: slugify(story.category) === "cat-breeds" ? "breeds" : slugify(story.category) === "cat-care" ? "cat-care" : "stories",
        ogType: "article",
        ogImage: story.image,
        jsonLd: schemas,
        content: articleContent,
      })
    );
    registerUrl(`/guides/${story.slug}.html`, "0.85", "monthly");
  }

  /* ---- PRODUCT FINDER QUIZ PAGE ---- */
  writeOut(
    "quiz.html",
    renderLayout({
      title: "Cat Product Finder Quiz",
      description: "Answer four quick questions about your cat's age, size, personality, and budget to match curated Cat Store finds.",
      canonicalPath: "/quiz.html",
      navActive: "store",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li><a href="/store/">Cat Store</a></li><li aria-current="page">Product Finder Quiz</li></ol></nav>
          ${renderDisclosureBar(true)}
          <section class="quiz-box" aria-labelledby="quiz-heading">
            <span class="pill pill-orange" style="margin-bottom:10px;">Cat Store Helper</span>
            <h1 id="quiz-heading" style="margin-bottom:8px;">Find the Right Gear for Your Cat</h1>
            <p class="section-sub">Tell us a little about your feline roommate and we will suggest matched picks from our Cat Store.</p>
            <form id="cat-finder-quiz">
              <div class="quiz-grid">
                <fieldset class="quiz-fieldset"><legend>1. Life Stage</legend><div class="quiz-options">
                  <div class="quiz-option"><input type="radio" id="q-age-kitten" name="age" value="kitten"><label for="q-age-kitten">Kitten</label></div>
                  <div class="quiz-option"><input type="radio" id="q-age-adult" name="age" value="adult" checked><label for="q-age-adult">Adult</label></div>
                  <div class="quiz-option"><input type="radio" id="q-age-senior" name="age" value="senior"><label for="q-age-senior">Senior (10+)</label></div>
                </div></fieldset>
                <fieldset class="quiz-fieldset"><legend>2. Body Size</legend><div class="quiz-options">
                  <div class="quiz-option"><input type="radio" id="q-size-small" name="size" value="small"><label for="q-size-small">Small</label></div>
                  <div class="quiz-option"><input type="radio" id="q-size-medium" name="size" value="medium" checked><label for="q-size-medium">Average</label></div>
                  <div class="quiz-option"><input type="radio" id="q-size-large" name="size" value="large"><label for="q-size-large">Large (13+ lbs)</label></div>
                </div></fieldset>
                <fieldset class="quiz-fieldset"><legend>3. Personality</legend><div class="quiz-options">
                  <div class="quiz-option"><input type="radio" id="q-pers-playful" name="personality" value="playful" checked><label for="q-pers-playful">Playful Hunter</label></div>
                  <div class="quiz-option"><input type="radio" id="q-pers-curious" name="personality" value="curious"><label for="q-pers-curious">Curious Explorer</label></div>
                  <div class="quiz-option"><input type="radio" id="q-pers-lounger" name="personality" value="lounger"><label for="q-pers-lounger">Cozy Lounger</label></div>
                  <div class="quiz-option"><input type="radio" id="q-pers-shy" name="personality" value="shy"><label for="q-pers-shy">Shy Burrower</label></div>
                </div></fieldset>
                <fieldset class="quiz-fieldset"><legend>4. Budget Range</legend><div class="quiz-options">
                  <div class="quiz-option"><input type="radio" id="q-bud-any" name="budget" value="any" checked><label for="q-bud-any">Any Range</label></div>
                  <div class="quiz-option"><input type="radio" id="q-bud-budget" name="budget" value="budget"><label for="q-bud-budget">Budget-Friendly</label></div>
                  <div class="quiz-option"><input type="radio" id="q-bud-mid" name="budget" value="mid"><label for="q-bud-mid">Mid-Range</label></div>
                  <div class="quiz-option"><input type="radio" id="q-bud-premium" name="budget" value="premium"><label for="q-bud-premium">Premium</label></div>
                </div></fieldset>
              </div>
              <button type="submit" class="btn btn-primary">Show Curated Picks ${ICONS.arrow}</button>
            </form>
            <div id="quiz-results" aria-live="polite"></div>
          </section>
        </div>
      </section>`,
    })
  );
  registerUrl("/quiz.html", "0.7", "monthly");

  /* ---- ADMIN PRICING STATUS DASHBOARD (noindex, read-only telemetry, zero secrets) ---- */
  const adminRows = products.map((p) => {
    const rec = pricingState.products?.[p.asin] || {};
    const v = p.pricing;
    return `<tr>
      <td><code>${escapeHtml(p.asin)}</code></td>
      <td><a href="/products/${p.slug}.html">${escapeHtml(p.name)}</a></td>
      <td>${escapeHtml(p.storeCategory)}</td>
      <td><span class="pill ${v.isVerified ? "pill-teal" : "pill-neutral"}">${escapeHtml(v.status)}</span></td>
      <td>${v.formattedPrice ? `<strong>${escapeHtml(v.formattedPrice)}</strong>` : "Fallback"}</td>
      <td>${escapeHtml(rec.lastVerifiedAt || "—")}</td>
      <td style="font-size:0.82rem;color:var(--ink-secondary);">${escapeHtml(rec.lastError || "None")}</td>
    </tr>`;
  }).join("");

  writeOut(
    "admin/pricing-status.html",
    renderLayout({
      title: "Admin — Amazon US Pricing Sync Overview",
      description: "Read-only administrative overview of Amazon US PA-API pricing synchronization status.",
      canonicalPath: "/admin/pricing-status.html",
      noindex: true,
      content: `
      <section class="section-tight">
        <div class="container">
          <span class="pill pill-neutral" style="margin-bottom:10px;">Internal Admin Overview &middot; Read-Only</span>
          <h1>Amazon US Pricing Synchronization Status</h1>
          <p class="section-sub" style="margin-bottom:20px;">Automated pricing runs strictly server-side via <code>scripts/pricing/admin.mjs</code> and GitHub Actions (<code>sync-pricing.yml</code>). Zero credentials are stored or exposed in browser code.</p>

          <div class="grid-4" style="margin-bottom:24px;">
            <div class="card" style="padding:18px;"><span class="pill pill-orange" style="align-self:flex-start;">Marketplace</span><strong style="font-size:1.25rem;margin-top:8px;">${escapeHtml(pricingState.marketplace)} (${escapeHtml(pricingState.currency)})</strong></div>
            <div class="card" style="padding:18px;"><span class="pill pill-neutral" style="align-self:flex-start;">Operational Status</span><strong style="font-size:1.15rem;margin-top:8px;">${escapeHtml(pricingState.operationalStatus)}</strong></div>
            <div class="card" style="padding:18px;"><span class="pill pill-teal" style="align-self:flex-start;">Verified Live Prices</span><strong style="font-size:1.25rem;margin-top:8px;">${verifiedUsdCount} / ${products.length}</strong></div>
            <div class="card" style="padding:18px;"><span class="pill pill-neutral" style="align-self:flex-start;">Sync Policy</span><strong style="font-size:1.05rem;margin-top:8px;">Every ${pricingState.config.syncIntervalHours}h (TTL ${pricingState.config.maxPriceAgeHours}h)</strong></div>
          </div>

          <div class="verdict-box">
            <div class="verdict-box-title">Manual &amp; Scheduled Controls</div>
            <p style="margin:0;">To trigger an authorized manual sync or single-ASIN refresh: run <strong>Actions → Sync Amazon US Product Pricing (PA-API 5.0) → Run workflow</strong> in GitHub, or execute <code>npm run pricing:sync</code> / <code>node scripts/pricing/admin.mjs refresh --asin B00DT2WL26</code> locally with server-side <code>.env</code> credentials.</p>
          </div>

          <h2>Catalog Price Verification Table</h2>
          <div class="table-wrap" role="region" aria-label="Product pricing verification table" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">ASIN</th>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Display Price</th>
                  <th scope="col">Last Verified</th>
                  <th scope="col">Last Error / Note</th>
                </tr>
              </thead>
              <tbody>${adminRows}</tbody>
            </table>
          </div>
        </div>
      </section>`,
    })
  );

  /* ---- ABOUT, CONTACT, DISCLAIMER, PRIVACY, TERMS, 404 ---- */
  writeOut(
    "about.html",
    renderLayout({
      title: "About Catastrophy",
      description: "Meet Catastrophy — a playful, trustworthy cat lifestyle magazine and curated Cat Store built for curious cat lovers.",
      canonicalPath: "/about.html",
      navActive: "about",
      jsonLd: [orgSchema],
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">About</li></ol></nav>
          <article class="prose">
            <h1>About Catastrophy</h1>
            <p>Catastrophy is an editorial cat lifestyle magazine celebrating everyday life with cats—from decoding hilarious tabletop habits and profiling gentle apartment breeds to publishing practical, stress-free care guides.</p>
            <h2>Editorial First, Store Second</h2>
            <p>We deliberately separate our magazine stories from our <a href="/store/">Cat Store</a>. You can read breed guides, feline facts, and behaviour stories without wading through shopping clutter. When you do want gear ideas, our Cat Store curates practical, low-risk indoor supplies linked directly to Amazon.com (US).</p>
            <h2>Our Transparency Standards</h2>
            <ul>
              <li><strong>No fabricated claims:</strong> We never invent product testing, fake reviews, artificial discounts, or unverified prices.</li>
              <li><strong>Honest pricing fallback:</strong> When verified Amazon US pricing is unavailable, we simply invite you to check the live price directly on Amazon.</li>
              <li><strong>No veterinary advice:</strong> Articles are strictly informational. Please consult a licensed veterinarian for medical or dietary questions.</li>
              <li><strong>Clear photography credit:</strong> Stock cat photography is transparently credited to its photographers and sources.</li>
            </ul>
            <h2>How Catastrophy Is Supported</h2>
            <p>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} Read our complete <a href="/disclaimer.html">Affiliate Disclosure</a>.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/about.html", "0.6", "monthly");

  writeOut(
    "contact.html",
    renderLayout({
      title: "Contact Catastrophy",
      description: "Get in touch with the Catastrophy editorial desk for story feedback, corrections, or general inquiries.",
      canonicalPath: "/contact.html",
      navActive: "contact",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Contact</li></ol></nav>
          <article class="prose">
            <h1>Contact Catastrophy</h1>
            <p>Have a story tip, spotted an outdated product specification, or want to share feedback on one of our guides? We would love to hear from you.</p>
            <div class="grid-2" style="margin:24px 0;">
              <div class="card" style="padding:22px;">
                <span class="pill pill-orange" style="align-self:flex-start;margin-bottom:10px;">Editorial Desk</span>
                <h2 style="margin:0 0 8px;font-size:1.25rem;">Email Us</h2>
                <p style="color:var(--ink-secondary);margin-bottom:12px;">For reader feedback, corrections, or editorial inquiries:</p>
                <a class="btn btn-primary btn-sm" href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a>
              </div>
              <div class="card" style="padding:22px;">
                <span class="pill pill-blush" style="align-self:flex-start;margin-bottom:10px;">Social</span>
                <h2 style="margin:0 0 8px;font-size:1.25rem;">Facebook Community</h2>
                <p style="color:var(--ink-secondary);margin-bottom:12px;">Join fellow cat lovers on our Facebook page:</p>
                <a class="btn btn-secondary btn-sm" href="${escapeHtml(SITE_CONFIG.SOCIAL_FACEBOOK)}" rel="noopener noreferrer" target="_blank">Catastrophy on Facebook ${ICONS.external}</a>
              </div>
            </div>
            <p style="font-size:0.92rem;color:var(--ink-secondary);">Please note that we cannot provide veterinary medical advice by email—contact a licensed veterinarian promptly for pet health emergencies.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/contact.html", "0.5", "yearly");

  writeOut(
    "disclaimer.html",
    renderLayout({
      title: "Affiliate Disclosure & Editorial Policy",
      description: "Amazon Associates affiliate disclosure, pricing transparency policy, and veterinary disclaimer for Catastrophy.",
      canonicalPath: "/disclaimer.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Affiliate Disclosure</li></ol></nav>
          <article class="prose">
            <h1>Affiliate Disclosure &amp; Transparency Policy</h1>
            <p style="color:var(--ink-secondary);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>
            <div class="verdict-box">
              <div class="verdict-box-title">Amazon Associates Disclosure</div>
              <p style="margin:0;"><strong>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)}</strong></p>
            </div>
            <h2>1. How Affiliate Links Work</h2>
            <p>${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}) participates in the Amazon Services LLC Associates Program. When you click an outbound product link in our Cat Store or buying guides and complete a qualifying purchase on Amazon.com, we may earn a referral fee at no additional cost to you.</p>
            <h2>2. Third-Party Retail Relationship</h2>
            <p>Catastrophy does not manufacture, stock, or directly sell third-party products featured in the Cat Store. All purchases, shipping, warranties, and returns are handled directly by Amazon.com or the respective third-party seller.</p>
            <h2>3. Pricing &amp; Availability Accuracy</h2>
            <p>We only display USD prices when retrieved and verified through an authorized Amazon API within permitted cache windows. Whenever verified pricing is unavailable or expired, we display "Check current price on Amazon" rather than estimating or guessing prices.</p>
            <h2>4. Veterinary Disclaimer</h2>
            <p>All magazine articles and product guides are published for informational purposes only and never replace advice from a licensed veterinarian.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/disclaimer.html", "0.5", "yearly");

  writeOut(
    "privacy-policy.html",
    renderLayout({
      title: "Privacy Policy",
      description: "How Catastrophy handles browser storage, outbound Amazon affiliate links, and reader privacy.",
      canonicalPath: "/privacy-policy.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Privacy Policy</li></ol></nav>
          <article class="prose">
            <h1>Privacy Policy</h1>
            <p style="color:var(--ink-secondary);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>
            <p>${escapeHtml(SITE_CONFIG.SITE_NAME)} is a lightweight static publication. We do not require accounts, sell visitor data, or load third-party ad trackers.</p>
            <h2>1. Local Browser Storage</h2>
            <p>We store three small preferences strictly inside your browser's <code>localStorage</code>: theme mode (<code>catastrophy_theme</code>), saved Cat Store shortlist (<code>catastrophy_favorites_v1</code>), and privacy notice dismissal (<code>catastrophy_cookie_ack_v1</code>).</p>
            <h2>2. Outbound Amazon Affiliate Links</h2>
            <p>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} Clicking an Amazon link may set Amazon referral cookies subject to Amazon's Privacy Notice.</p>
            <h2>3. Hosting &amp; Contact</h2>
            <p>Hosted on GitHub Pages. Email inquiries sent to <a href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a> are used solely to reply to you.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/privacy-policy.html", "0.4", "yearly");

  writeOut(
    "terms.html",
    renderLayout({
      title: "Terms of Service",
      description: "Terms of use and content disclaimers for Catastrophy.",
      canonicalPath: "/terms.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Terms of Service</li></ol></nav>
          <article class="prose">
            <h1>Terms of Service</h1>
            <p style="color:var(--ink-secondary);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>
            <p>By browsing ${escapeHtml(SITE_CONFIG.SITE_NAME)}, you agree that all articles and product guides are informational only, do not constitute veterinary advice, and link to third-party merchants (Amazon.com) whose own terms govern purchases and returns. ${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)}</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/terms.html", "0.4", "yearly");

  writeOut(
    "404.html",
    renderLayout({
      title: "Page Not Found (404)",
      description: "That page wandered off like a curious cat. Explore fresh cat stories or visit the Cat Store.",
      canonicalPath: "/404.html",
      content: `
      <section class="section">
        <div class="container" style="max-width:640px;text-align:center;">
          <span class="pill pill-orange" style="margin-bottom:14px;">Error 404</span>
          <h1>Looks Like a Cat Knocked This Page Off the Shelf.</h1>
          <p class="section-sub" style="margin:0 auto 26px;">The page you requested could not be found. Jump back into our latest cat stories or explore the Cat Store.</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
            <a class="btn btn-primary" href="/">Back to Home</a>
            <a class="btn btn-secondary" href="/stories/">Explore Stories</a>
            <a class="btn btn-secondary" href="/store/">Visit Cat Store</a>
          </div>
        </div>
      </section>`,
    })
  );

  // ROBOTS.TXT & SITEMAP.XML
  writeOut(
    "robots.txt",
    `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${SITE_CONFIG.SITE_URL}/sitemap.xml\n`
  );

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map((u) => `  <url>\n    <loc>${escapeHtml(u.loc)}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`)
  .join("\n")}
</urlset>
`;
  writeOut("sitemap.xml", sitemapXml);

  console.log(`Build complete! Generated ${sitemapUrls.length} canonical URLs, ${mergedStories.length} stories (${bloggerCache.posts.length} Blogger + ${localStories.length} editorial), and ${products.length} Cat Store items.`);
}

build();
