#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG, buildAmazonUrl } from "../config/site.config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const outArgIdx = args.indexOf("--out");
const OUT_DIR = outArgIdx !== -1 && args[outArgIdx + 1]
  ? path.resolve(ROOT, args[outArgIdx + 1])
  : ROOT;

const CATEGORIES = [
  { slug: "toys", name: "Toys", desc: "Track toys, wands, foraging puzzles & ambush tunnels" },
  { slug: "scratchers", name: "Scratchers & Trees", desc: "Tall sisal posts, curved lounges & climbing towers" },
  { slug: "beds", name: "Beds & Hammocks", desc: "Window perches, wool caves, cubes & bolster nests" },
  { slug: "fountains", name: "Fountains & Feeders", desc: "Steel fountains, porcelain bowls & hunting feeders" },
  { slug: "grooming", name: "Grooming & Litter Accessories", desc: "Undercoat combs, fur rollers, pails & litter mats" },
];

const TIER_LABELS = {
  budget: "Budget-Friendly",
  mid: "Mid-Range",
  premium: "Premium",
};

const ICONS = {
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  moon: '<svg data-icon-moon width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  sun: '<svg data-icon-sun width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:none"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  external: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>',
  shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m9 12 2 2 4-4"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
  catToys: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 8.5c2 2 5 2 7 0"/><path d="M8.5 15.5c2-2 5-2 7 0"/><circle cx="12" cy="12" r="2"/></svg>',
  catScratchers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="4" width="6" height="14" rx="1"/><path d="M5 20h14"/><path d="M9 8h6"/><path d="M9 11.5h6"/><path d="M9 15h6"/></svg>',
  catBeds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14c0-4 3.5-7 9-7s9 3 9 7v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-3Z"/><path d="M7 15c1.5-1.2 3.2-1.8 5-1.8s3.5.6 5 1.8"/></svg>',
  catFountains: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s4.5 5 4.5 8.5a4.5 4.5 0 0 1-9 0C7.5 8 12 3 12 3Z"/><path d="M4 18h16"/><path d="M6 21h12"/></svg>',
  catGrooming: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="7" rx="2"/><path d="M7 11v5"/><path d="M10.3 11v5"/><path d="M13.7 11v5"/><path d="M17 11v5"/><path d="M9 20h6"/></svg>',
};

function categoryIcon(slug) {
  switch (slug) {
    case "toys": return ICONS.catToys;
    case "scratchers": return ICONS.catScratchers;
    case "beds": return ICONS.catBeds;
    case "fountains": return ICONS.catFountains;
    case "grooming": return ICONS.catGrooming;
    default: return ICONS.catToys;
  }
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
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function writeOut(relPath, content) {
  const full = path.join(OUT_DIR, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, content, "utf8");
}

/* ---- Minimal YAML Frontmatter Parser (Zero Dependencies) ---- */
function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, body: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx === -1) return { data: {}, body: normalized };

  const fmText = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data = {};
  const lines = fmText.split("\n");

  let currentKey = null;
  let currentFaqObj = null;

  for (const line of lines) {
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
      if (val !== "") {
        data[currentKey] = val.replace(/^["']|["']$/g, "");
      } else {
        data[currentKey] = [];
      }
    }
  }
  return { data, body };
}

/* ---- Minimal Markdown Renderer with TOC + Accessible Tables ---- */
function renderInline(text) {
  let out = escapeHtml(text);
  // Inline code
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // Links
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
    const isExt = /^https?:\/\//i.test(href) && !href.startsWith(SITE_CONFIG.SITE_URL);
    if (isExt) {
      const isAmz = href.includes("amazon.com");
      const rel = isAmz ? 'nofollow sponsored noopener' : 'noopener noreferrer';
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

    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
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

    // Table
    if (line.trim().startsWith("|") && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const parseRow = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const headers = parseRow(line);
      i += 2; // skip header & divider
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

    // Blockquote
    if (line.trim().startsWith("> ")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith("> ")) {
        qLines.push(lines[i].trim().slice(2));
        i++;
      }
      html.push(`<blockquote><p>${renderInline(qLines.join(" "))}</p></blockquote>`);
      continue;
    }

    // Unordered List
    if (/^-\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^-\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^-\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(line.trim())) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(`<li>${renderInline(lines[i].trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      html.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    // Paragraph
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
function renderDisclosureBar() {
  return `<aside class="disclosure-bar" aria-label="Affiliate disclosure">
  <div><strong>Reader Transparency:</strong> ${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} We research owner reviews, materials, and specs independently.</div>
  <a href="/disclaimer.html">Full disclosure</a>
</aside>`;
}

function renderAmazonButton(product, extraClass = "") {
  const url = buildAmazonUrl(product.asin);
  return `<a class="btn btn-primary ${extraClass}" href="${url}" rel="nofollow sponsored noopener" target="_blank">Check current price on Amazon ${ICONS.external}</a>`;
}

function renderProductVisual(product, includeFav = true) {
  const hasSiteStripe = Boolean(product.amazon_image_html && product.amazon_image_html.trim());
  const badgeHtml = product.badge
    ? `<span class="pill ${product.badge === "Top Pick" ? "pill-accent" : "pill-primary"} product-visual-badge">${escapeHtml(product.badge)}</span>`
    : "";
  const favHtml = includeFav
    ? `<button type="button" class="fav-toggle" data-fav-slug="${product.slug}" data-fav-name="${escapeHtml(product.name)}" aria-pressed="false" aria-label="Save ${escapeHtml(product.name)} to favorites">${ICONS.heart}</button>`
    : "";

  if (hasSiteStripe) {
    return `<div class="product-visual" data-cat="${product.categorySlug}">
  ${badgeHtml}
  ${favHtml}
  ${product.amazon_image_html}
</div>`;
  }

  return `<div class="product-visual" data-cat="${product.categorySlug}">
  <!-- TODO: Paste SiteStripe product image HTML into data/products.json ("amazon_image_html") for ASIN ${product.asin} -->
  ${badgeHtml}
  ${favHtml}
  <div class="product-visual-icon">${categoryIcon(product.categorySlug)}</div>
  <span class="product-visual-brand">${escapeHtml(product.brand)}</span>
  <span style="font-size:0.78rem;color:var(--ink-muted);margin-top:4px;">${escapeHtml(product.category)}</span>
</div>`;
}

function renderProductCard(product, idx = 0) {
  const searchHay = [product.name, product.brand, product.category, TIER_LABELS[product.priceTier], ...product.bestFor, product.verdict].join(" ");
  return `<article class="card" data-product-card data-cat="${product.categorySlug}" data-tier="${product.priceTier}" data-slug="${product.slug}" data-name="${escapeHtml(product.name)}" data-index="${idx}" data-search="${escapeHtml(searchHay)}">
  ${renderProductVisual(product, true)}
  <div class="card-body">
    <div class="card-meta">
      <span>${escapeHtml(product.brand)}</span>
      <span class="pill pill-neutral">${escapeHtml(TIER_LABELS[product.priceTier])}</span>
    </div>
    <h3 class="card-title"><a href="/products/${product.slug}.html">${escapeHtml(product.name)}</a></h3>
    <p style="font-size:0.93rem;color:var(--ink-muted);margin-bottom:12px;">${escapeHtml(product.verdict)}</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
      ${product.bestFor.slice(0, 2).map((b) => `<span class="pill pill-neutral" style="font-size:0.7rem;">${escapeHtml(b)}</span>`).join("")}
    </div>
    <div class="card-footer">
      ${renderAmazonButton(product, "btn-sm btn-block")}
      <a class="btn btn-secondary btn-sm btn-block" href="/products/${product.slug}.html">Read Full Review</a>
    </div>
  </div>
</article>`;
}

function renderQuizSection(compactHeading = false) {
  const HeadingTag = compactHeading ? "h2" : "h1";
  return `<section class="quiz-box" aria-labelledby="quiz-heading">
  <span class="pill pill-accent" style="margin-bottom:10px;">Interactive Product Matcher</span>
  <${HeadingTag} id="quiz-heading" style="margin-bottom:8px;">Find the Right Gear for Your Cat</${HeadingTag}>
  <p class="section-sub">Answer four quick questions about your cat and we will match tailored picks from our 20 researched essentials.</p>
  <form id="cat-finder-quiz">
    <div class="quiz-grid">
      <fieldset class="quiz-fieldset">
        <legend>1. Cat's Life Stage</legend>
        <div class="quiz-options">
          <div class="quiz-option"><input type="radio" id="q-age-kitten" name="age" value="kitten"><label for="q-age-kitten">Kitten (under 1 yr)</label></div>
          <div class="quiz-option"><input type="radio" id="q-age-adult" name="age" value="adult" checked><label for="q-age-adult">Adult (1–9 yrs)</label></div>
          <div class="quiz-option"><input type="radio" id="q-age-senior" name="age" value="senior"><label for="q-age-senior">Senior (10+ yrs)</label></div>
        </div>
      </fieldset>
      <fieldset class="quiz-fieldset">
        <legend>2. Body Size</legend>
        <div class="quiz-options">
          <div class="quiz-option"><input type="radio" id="q-size-small" name="size" value="small"><label for="q-size-small">Small (under 8 lbs)</label></div>
          <div class="quiz-option"><input type="radio" id="q-size-medium" name="size" value="medium" checked><label for="q-size-medium">Average (8–12 lbs)</label></div>
          <div class="quiz-option"><input type="radio" id="q-size-large" name="size" value="large"><label for="q-size-large">Large (13+ lbs)</label></div>
        </div>
      </fieldset>
      <fieldset class="quiz-fieldset">
        <legend>3. Personality Streak</legend>
        <div class="quiz-options">
          <div class="quiz-option"><input type="radio" id="q-pers-playful" name="personality" value="playful" checked><label for="q-pers-playful">Playful Hunter</label></div>
          <div class="quiz-option"><input type="radio" id="q-pers-curious" name="personality" value="curious"><label for="q-pers-curious">Curious Explorer</label></div>
          <div class="quiz-option"><input type="radio" id="q-pers-lounger" name="personality" value="lounger"><label for="q-pers-lounger">Cozy Lounger</label></div>
          <div class="quiz-option"><input type="radio" id="q-pers-shy" name="personality" value="shy"><label for="q-pers-shy">Shy Burrower</label></div>
        </div>
      </fieldset>
      <fieldset class="quiz-fieldset">
        <legend>4. Preferred Budget Tier</legend>
        <div class="quiz-options">
          <div class="quiz-option"><input type="radio" id="q-bud-any" name="budget" value="any" checked><label for="q-bud-any">Any Tier</label></div>
          <div class="quiz-option"><input type="radio" id="q-bud-budget" name="budget" value="budget"><label for="q-bud-budget">Budget-Friendly</label></div>
          <div class="quiz-option"><input type="radio" id="q-bud-mid" name="budget" value="mid"><label for="q-bud-mid">Mid-Range</label></div>
          <div class="quiz-option"><input type="radio" id="q-bud-premium" name="budget" value="premium"><label for="q-bud-premium">Premium</label></div>
        </div>
      </fieldset>
    </div>
    <button type="submit" class="btn btn-accent">Show Tailored Recommendations ${ICONS.arrow}</button>
  </form>
  <div id="quiz-results" aria-live="polite"></div>
</section>`;
}

function renderNewsletterBlock() {
  // Hidden cleanly until SITE_CONFIG.NEWSLETTER_ENDPOINT is configured (no broken forms!)
  if (!SITE_CONFIG.NEWSLETTER_ENDPOINT) return "";
  return `<section class="section-tight">
  <div class="container">
    <div class="quiz-box">
      <h2>Get Calm, Practical Cat Gear Notes</h2>
      <p class="section-sub">Occasional buying guides and updates when we add new researched picks. Unsubscribe anytime.</p>
      <form action="${escapeHtml(SITE_CONFIG.NEWSLETTER_ENDPOINT)}" method="post" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
        <label for="newsletter-email" class="sr-only">Email address</label>
        <input id="newsletter-email" name="email" type="email" required placeholder="you@example.com" class="input input-grow">
        <button type="submit" class="btn btn-primary">Subscribe</button>
      </form>
    </div>
  </div>
</section>`;
}

function renderAdSlot() {
  // Strictly controlled by ADS_ENABLED flag — renders zero markup or placeholders when OFF
  if (!SITE_CONFIG.ADS_ENABLED) return "";
  return `<div class="ad-slot" data-ad-slot="true" aria-label="Advertisement"></div>`;
}

function renderLayout({
  title,
  description,
  canonicalPath,
  navActive = "",
  ogType = "website",
  jsonLd = [],
  bodyClass = "",
  stickyBarHtml = "",
  content,
}) {
  const canonicalUrl = `${SITE_CONFIG.SITE_URL}${canonicalPath}`;
  const fullTitle = title === SITE_CONFIG.SITE_NAME ? `${SITE_CONFIG.SITE_NAME} — ${SITE_CONFIG.SITE_TAGLINE}` : `${title} | ${SITE_CONFIG.SITE_NAME}`;

  const navItems = [
    { id: "home", label: "Home", href: "/" },
    { id: "shop", label: "Shop", href: "/shop.html" },
    { id: "guides", label: "Guides", href: "/guides/" },
    { id: "quiz", label: "Product Finder", href: "/quiz.html" },
    { id: "about", label: "About", href: "/about.html" },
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
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <meta name="theme-color" content="#FAF6F0">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.SITE_NAME)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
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
        <img class="brand-logo" src="/favicon.svg" alt="" width="38" height="38">
        <span>${escapeHtml(SITE_CONFIG.SITE_NAME)}</span>
      </a>

      <nav class="primary-nav" aria-label="Main navigation">
        ${navItems.map((n) => `<a class="nav-link" href="${n.href}"${navActive === n.id ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
      </nav>

      <div class="header-actions">
        <button id="open-search" type="button" class="icon-btn" aria-label="Search products and guides">
          ${ICONS.search}
          <span class="sr-only">Search</span>
        </button>
        <button id="open-favorites" type="button" class="icon-btn" aria-label="Open saved favorites">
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
    ${renderAdSlot()}
    ${renderNewsletterBlock()}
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
          <p style="font-size:0.92rem;color:var(--ink-muted);max-width:34ch;">Independent, research-backed indoor cat gear reviews and practical care guides built to help cat parents buy once and buy well.</p>
        </div>
        <div>
          <h2 class="footer-heading">Categories</h2>
          <ul class="footer-links">
            ${CATEGORIES.map((c) => `<li><a href="/shop.html?category=${c.slug}">${escapeHtml(c.name)}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h2 class="footer-heading">Explore</h2>
          <ul class="footer-links">
            <li><a href="/shop.html">All 20 Reviewed Products</a></li>
            <li><a href="/guides/">Guides &amp; Roundups</a></li>
            <li><a href="/quiz.html">Product Finder Quiz</a></li>
            <li><a href="/about.html">About Our Research</a></li>
            <li><a href="/contact.html">Contact</a></li>
          </ul>
        </div>
        <div>
          <h2 class="footer-heading">Policies</h2>
          <ul class="footer-links">
            <li><a href="/disclaimer.html">Affiliate Disclosure</a></li>
            <li><a href="/privacy-policy.html">Privacy Policy</a></li>
            <li><a href="/terms.html">Terms of Service</a></li>
            <li><a href="/sitemap.xml">XML Sitemap</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-disclosure">
        <strong>Amazon Affiliate Disclosure:</strong> ${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} Product information is based on independent research of specifications and owner feedback; informational content is never a substitute for licensed veterinary care. <a href="/disclaimer.html">Read full disclosure</a>.
      </div>

      <div class="footer-bottom">
        <span>&copy; ${SITE_CONFIG.COPYRIGHT_YEAR} ${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}). All rights reserved.</span>
        <span>Last site review: ${SITE_CONFIG.LAST_UPDATED}</span>
      </div>
    </div>
  </footer>

  <!-- Global Search Modal -->
  <div id="search-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="search-modal-title">
    <div class="modal-panel">
      <div class="modal-head">
        <h2 id="search-modal-title" style="margin:0;font-size:1.25rem;">Search Products &amp; Guides</h2>
        <button id="close-search" type="button" class="icon-btn" aria-label="Close search">${ICONS.close}</button>
      </div>
      <label for="global-search-input" class="sr-only">Search catalog</label>
      <input id="global-search-input" type="search" class="input" style="width:100%;" placeholder="Search scratcher, fountain, senior bed, litter mat...">
      <ul id="global-search-results" class="search-results" aria-live="polite"></ul>
    </div>
  </div>

  <!-- Saved Favorites Modal -->
  <div id="favorites-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="favorites-modal-title">
    <div class="modal-panel">
      <div class="modal-head">
        <h2 id="favorites-modal-title" style="margin:0;font-size:1.25rem;">Saved Shortlist</h2>
        <button id="close-favorites" type="button" class="icon-btn" aria-label="Close saved list">${ICONS.close}</button>
      </div>
      <p style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:10px;">Saved locally in your browser so you can compare picks anytime.</p>
      <ul id="favorites-list" class="search-results" aria-live="polite"></ul>
    </div>
  </div>

  <!-- Lightweight Privacy-Friendly Cookie Notice -->
  <aside id="cookie-banner" class="cookie-banner" aria-label="Cookie and storage notice">
    <p style="margin:0;color:var(--ink-muted);"><strong style="color:var(--ink);">Privacy-first notice:</strong> We use local browser storage only for your theme choice and saved shortlist. Outbound Amazon links use Amazon Associates tracking cookies. <a href="/privacy-policy.html">Privacy Policy</a></p>
    <div style="display:flex;justify-content:flex-end;">
      <button id="cookie-accept" type="button" class="btn btn-primary btn-sm">Got it</button>
    </div>
  </aside>

  <script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}

/* ---- Main Build Pipeline ---- */
function build() {
  console.log(`Building Catastrophy static site into: ${OUT_DIR}`);

  // 1. Load & validate products
  const productsPath = path.join(ROOT, "data", "products.json");
  const products = JSON.parse(fs.readFileSync(productsPath, "utf8")).map((p) => ({
    ...p,
    tierLabel: TIER_LABELS[p.priceTier] || "Mid-Range",
    affiliateUrl: buildAmazonUrl(p.asin),
  }));

  if (products.length !== 20) {
    throw new Error(`Expected 20 products in data/products.json, found ${products.length}`);
  }

  // Keep products.json affiliateUrl synchronized with single config AMAZON_TAG
  fs.writeFileSync(
    productsPath,
    JSON.stringify(
      products.map(({ tierLabel, ...rest }) => rest),
      null,
      2
    ) + "\n",
    "utf8"
  );

  const productBySlug = new Map(products.map((p) => [p.slug, p]));

  // 2. Load & parse all Markdown guides
  const contentDir = path.join(ROOT, "content");
  const guideFiles = fs.readdirSync(contentDir).filter((f) => f.endsWith(".md")).sort();
  const guides = guideFiles.map((file) => {
    const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
    const { data, body } = parseFrontmatter(raw);
    const rendered = renderMarkdown(body);
    const wordCount = body.split(/\s+/).filter(Boolean).length;
    return {
      slug: data.slug || file.replace(/\.md$/, ""),
      title: data.title,
      description: data.description,
      type: data.type || "Guide",
      category: data.category || "Cat Care",
      keyword: data.keyword || "",
      lastReviewed: data.lastReviewed || SITE_CONFIG.LAST_UPDATED,
      readingTime: Number(data.readingTime || Math.max(5, Math.round(wordCount / 180))),
      quickVerdict: data.quickVerdict || "",
      featuredProducts: Array.isArray(data.featuredProducts) ? data.featuredProducts : [],
      relatedGuides: Array.isArray(data.relatedGuides) ? data.relatedGuides : [],
      faq: Array.isArray(data.faq) ? data.faq : [],
      html: rendered.html,
      toc: rendered.toc,
      wordCount,
    };
  });

  const guideBySlug = new Map(guides.map((g) => [g.slug, g]));

  // 3. Copy static assets & GitHub Pages files
  writeOut("assets/css/main.css", fs.readFileSync(path.join(ROOT, "src/styles/main.css"), "utf8"));
  writeOut("assets/js/site.js", fs.readFileSync(path.join(ROOT, "src/scripts/site.js"), "utf8"));
  writeOut(".nojekyll", "");
  writeOut("CNAME", `${SITE_CONFIG.DOMAIN}\n`);
  if (OUT_DIR !== ROOT) {
    writeOut("favicon.svg", fs.readFileSync(path.join(ROOT, "favicon.svg"), "utf8"));
  }

  // Write client-side search & quiz index
  writeOut(
    "assets/data/search-index.json",
    JSON.stringify({
      products: products.map((p) => ({
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        category: p.category,
        categorySlug: p.categorySlug,
        priceTier: p.priceTier,
        tierLabel: p.tierLabel,
        badge: p.badge,
        bestFor: p.bestFor,
        verdict: p.verdict,
        quizProfile: p.quizProfile,
        affiliateUrl: p.affiliateUrl,
      })),
      guides: guides.map((g) => ({
        slug: g.slug,
        title: g.title,
        type: g.type,
        category: g.category,
        description: g.description,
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

  /* ---- PAGE 1: HOME ---- */
  const topPicks = products.filter((p) => p.badge === "Top Pick");
  const featuredGuides = guides.slice(0, 6);

  const homeContent = `
  <section class="hero">
    <div class="container hero-grid">
      <div>
        <div class="hero-eyebrow">
          <span class="pill pill-accent">${ICONS.shield} Independent Research Reviews</span>
        </div>
        <h1>Calm, Honest Gear Reviews for Happier Indoor Cats.</h1>
        <p class="hero-lead">No flashy gimmicks, no fragile gadgets, and no filler. We analyze thousands of long-term cat owner reviews, materials, and durability specs to highlight 20 low-risk essentials that earn their space in your home.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="/shop.html">Browse All 20 Picks ${ICONS.arrow}</a>
          <a class="btn btn-secondary" href="/quiz.html">Take the 30-Second Cat Quiz</a>
        </div>
        <div class="trust-strip">
          <span class="trust-item">${ICONS.check} Research-based editorial process</span>
          <span class="trust-item">${ICONS.check} Zero food, meds or recalled items</span>
          <span class="trust-item">${ICONS.check} Clear pros, cons &amp; who should skip</span>
        </div>
      </div>

      <aside class="hero-card" aria-label="Catastrophy at a glance">
        <span class="pill pill-primary">Curated &amp; Low-Risk</span>
        <h2 style="margin-top:12px;font-size:1.45rem;">What Makes Our Shortlist Different</h2>
        <p style="font-size:0.93rem;color:var(--ink-muted);">Every product featured on Catastrophy is chosen from proven, widely reviewed cat staples across 20 distinct brands—excluding ingestibles, veterinary meds, and failure-prone electronics.</p>
        <div class="hero-stat-grid">
          <div class="hero-stat"><span class="hero-stat-num">20</span><span class="hero-stat-label">Researched Essentials</span></div>
          <div class="hero-stat"><span class="hero-stat-num">5</span><span class="hero-stat-label">Core Care Categories</span></div>
          <div class="hero-stat"><span class="hero-stat-num">12</span><span class="hero-stat-label">In-Depth Care Guides</span></div>
          <div class="hero-stat"><span class="hero-stat-num">100%</span><span class="hero-stat-label">Transparent Pros &amp; Cons</span></div>
        </div>
      </aside>
    </div>
  </section>

  <section class="section-tight">
    <div class="container">
      ${renderDisclosureBar()}
      <div class="section-head">
        <div>
          <h2>Explore by Category</h2>
          <p class="section-sub">Four carefully vetted essentials in every everyday indoor cat category.</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="/shop.html">View full directory</a>
      </div>
      <div class="grid-5">
        ${CATEGORIES.map((c) => `
          <a class="cat-tile" href="/shop.html?category=${c.slug}">
            <span class="cat-tile-icon">${categoryIcon(c.slug)}</span>
            <span class="cat-tile-title">${escapeHtml(c.name)}</span>
            <span class="cat-tile-count">4 reviewed picks</span>
          </a>`).join("")}
      </div>
    </div>
  </section>

  <section class="section section-tinted">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Category Top Picks</h2>
          <p class="section-sub">One standout performer from each category based on durability, material hygiene, and long-term owner feedback.</p>
        </div>
        <a class="btn btn-primary btn-sm" href="/shop.html">Compare all 20 items</a>
      </div>
      <div class="grid-3">
        ${topPicks.map((p, i) => renderProductCard(p, i)).join("")}
      </div>

      <div style="margin-top:36px;">
        <h3>Quick Top-Pick Comparison</h3>
        <div class="table-wrap" role="region" aria-label="Top picks comparison table" tabindex="0">
          <table>
            <thead>
              <tr>
                <th scope="col">Product</th>
                <th scope="col">Category</th>
                <th scope="col">Best For</th>
                <th scope="col">Tier</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              ${topPicks.map((p) => `<tr>
                <td><a href="/products/${p.slug}.html"><strong>${escapeHtml(p.name)}</strong></a></td>
                <td>${escapeHtml(p.category)}</td>
                <td>${escapeHtml(p.bestFor.slice(0, 2).join(", "))}</td>
                <td><span class="pill pill-neutral">${escapeHtml(p.tierLabel)}</span></td>
                <td><a href="${p.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">Check current price on Amazon</a></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="quiz">
    <div class="container">
      ${renderQuizSection(true)}
    </div>
  </section>

  <section class="section section-tinted">
    <div class="container">
      <div class="section-head">
        <div>
          <h2>Latest Research Guides &amp; Roundups</h2>
          <p class="section-sub">Practical, jargon-free articles with comparison tables, clear trade-offs, and step-by-step advice.</p>
        </div>
        <a class="btn btn-secondary btn-sm" href="/guides/">Read all 12 guides</a>
      </div>
      <div class="grid-3">
        ${featuredGuides.map((g) => `
          <article class="card">
            <div class="card-body">
              <div class="card-meta">
                <span class="pill pill-accent">${escapeHtml(g.type)}</span>
                <span>${g.readingTime} min read</span>
              </div>
              <h3 class="card-title"><a href="/guides/${g.slug}.html">${escapeHtml(g.title)}</a></h3>
              <p style="font-size:0.93rem;color:var(--ink-muted);">${escapeHtml(g.description)}</p>
              <div class="card-footer">
                <a class="btn btn-secondary btn-sm" href="/guides/${g.slug}.html">Read Guide ${ICONS.arrow}</a>
              </div>
            </div>
          </article>`).join("")}
      </div>
    </div>
  </section>`;

  writeOut(
    "index.html",
    renderLayout({
      title: SITE_CONFIG.SITE_NAME,
      description: "Independent, research-backed cat product reviews, comparisons, and practical indoor cat care guides across toys, scratchers, beds, fountains, and litter care.",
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
  registerUrl("/", "1.0", "weekly");

  /* ---- PAGE 2: SHOP DIRECTORY ---- */
  const shopContent = `
  <section class="section-tight">
    <div class="container">
      <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Shop Directory</li></ol></nav>
      <h1>Researched Indoor Cat Essentials</h1>
      <p class="section-sub" style="margin-bottom:18px;">Filter all 20 vetted products by category, sort by budget tier, search by feature, or open your saved shortlist. We never publish stale prices—tap any link to check live availability on Amazon.</p>
      ${renderDisclosureBar()}

      <div class="filter-bar" role="region" aria-label="Filter and sort products">
        <div class="chip-group" role="group" aria-label="Filter by category">
          <button type="button" class="filter-chip" data-filter-cat="all" aria-pressed="true">All (20)</button>
          ${CATEGORIES.map((c) => `<button type="button" class="filter-chip" data-filter-cat="${c.slug}" aria-pressed="false">${escapeHtml(c.name)} (4)</button>`).join("")}
        </div>
        <div class="filter-row">
          <label for="shop-search" class="sr-only">Search products</label>
          <input id="shop-search" type="search" class="input input-grow" placeholder="Filter by brand, material, or cat need (e.g. senior, sisal, stainless)...">
          <label for="shop-sort-tier" class="sr-only">Sort products</label>
          <select id="shop-sort-tier" class="select">
            <option value="featured">Sort: Featured Order</option>
            <option value="tier-asc">Tier: Budget to Premium</option>
            <option value="tier-desc">Tier: Premium to Budget</option>
            <option value="name">Name: A to Z</option>
          </select>
          <button id="shop-fav-only" type="button" class="filter-chip" aria-pressed="false">Saved Only</button>
        </div>
      </div>

      <p id="shop-results-count" style="font-size:0.9rem;color:var(--ink-muted);margin-bottom:16px;" aria-live="polite">Showing 20 of 20 researched products</p>

      <div id="shop-grid" class="grid-4">
        ${products.map((p, idx) => renderProductCard(p, idx)).join("")}
      </div>

      <div id="shop-empty-state" class="quiz-box" style="display:none;text-align:center;margin-top:24px;">
        <h3>No products match your current filter</h3>
        <p style="color:var(--ink-muted);">Try clearing your search term or switching back to all categories.</p>
        <button id="shop-reset-filters" type="button" class="btn btn-primary btn-sm">Reset Filters</button>
      </div>
    </div>
  </section>`;

  writeOut(
    "shop.html",
    renderLayout({
      title: "Cat Supplies Directory — 20 Researched Essentials",
      description: "Filter and compare 20 thoroughly researched indoor cat toys, scratching posts, beds, water fountains, and litter accessories by category and budget tier.",
      canonicalPath: "/shop.html",
      navActive: "shop",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_CONFIG.SITE_URL}/shop.html` },
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Catastrophy 20 Researched Indoor Cat Essentials",
          numberOfItems: products.length,
          itemListElement: products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            url: `${SITE_CONFIG.SITE_URL}/products/${p.slug}.html`,
          })),
        },
      ],
      content: shopContent,
    })
  );
  registerUrl("/shop.html", "0.9", "weekly");

  /* ---- PAGE 3: QUIZ PAGE ---- */
  const quizContent = `
  <section class="section-tight">
    <div class="container">
      <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Product Finder Quiz</li></ol></nav>
      ${renderDisclosureBar()}
      ${renderQuizSection(false)}
    </div>
  </section>`;

  writeOut(
    "quiz.html",
    renderLayout({
      title: "Cat Product Finder Quiz",
      description: "Answer four quick questions about your cat's age, size, personality, and budget tier to get tailored, research-backed gear recommendations.",
      canonicalPath: "/quiz.html",
      navActive: "quiz",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Product Finder Quiz", item: `${SITE_CONFIG.SITE_URL}/quiz.html` },
          ],
        },
      ],
      content: quizContent,
    })
  );
  registerUrl("/quiz.html", "0.8", "monthly");

  /* ---- PAGES 4–23: 20 INDIVIDUAL PRODUCT PAGES ---- */
  for (const product of products) {
    const siblings = products.filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug);
    const linkedGuides = product.relatedGuides.map((s) => guideBySlug.get(s)).filter(Boolean);

    const stickyBar = `<div class="sticky-mobile-cta" role="region" aria-label="Quick purchase action">
  <span class="sticky-mobile-cta-title">${escapeHtml(product.name)}</span>
  <a class="btn btn-primary btn-sm" style="flex-shrink:0;" href="${product.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">Check Price</a>
</div>`;

    const productContent = `
    <section class="section-tight">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumbs">
            <li><a href="/">Home</a></li>
            <li><a href="/shop.html">Shop</a></li>
            <li><a href="/shop.html?category=${product.categorySlug}">${escapeHtml(product.category)}</a></li>
            <li aria-current="page">${escapeHtml(product.name)}</li>
          </ol>
        </nav>

        ${renderDisclosureBar()}

        <div class="product-hero">
          <div class="product-detail-visual">
            ${renderProductVisual(product, true)}
          </div>

          <div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <span class="pill pill-accent">${escapeHtml(product.category)}</span>
              <span class="pill pill-neutral">${escapeHtml(product.tierLabel)}</span>
              ${product.badge ? `<span class="pill pill-primary">${escapeHtml(product.badge)}</span>` : ""}
            </div>
            <h1>${escapeHtml(product.name)}</h1>
            <p style="font-size:0.94rem;color:var(--ink-muted);margin-bottom:16px;">By <strong>${escapeHtml(product.brand)}</strong> &middot; Last reviewed: ${SITE_CONFIG.LAST_UPDATED}</p>

            <div class="verdict-box">
              <div class="verdict-box-title">Our Research Verdict</div>
              <p style="margin:0;">${escapeHtml(product.verdict)}</p>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:20px;">
              ${renderAmazonButton(product)}
              <button type="button" class="btn btn-secondary" data-fav-slug="${product.slug}" data-fav-name="${escapeHtml(product.name)}" aria-pressed="false">
                ${ICONS.heart} <span data-fav-label>Save</span>
              </button>
            </div>

            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <strong style="font-size:0.86rem;margin-right:4px;align-self:center;">Best for:</strong>
              ${product.bestFor.map((tag) => `<span class="pill pill-neutral">${escapeHtml(tag)}</span>`).join("")}
            </div>
          </div>
        </div>

        <div class="prose" style="max-width:820px;">
          <h2>Research Overview &amp; Real-World Takeaways</h2>
          <p style="font-size:0.9rem;color:var(--ink-muted);"><em>Editorial note: This review is based on independent research of manufacturer specifications, material durability patterns, and hundreds of long-term owner reviews.</em></p>
          ${product.reviewBody.map((para) => `<p>${escapeHtml(para)}</p>`).join("\n")}

          <h2>Key Specifications &amp; Features</h2>
          <ul>
            ${product.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
          </ul>

          <div class="pros-cons-grid">
            <div class="pros-box">
              <h3 style="margin-top:0;">What Owners Love</h3>
              <ul class="check-list">
                ${product.pros.map((pro) => `<li>${escapeHtml(pro)}</li>`).join("")}
              </ul>
            </div>
            <div class="cons-box">
              <h3 style="margin-top:0;">Honest Trade-Offs</h3>
              <ul class="check-list">
                ${product.cons.map((con) => `<li>${escapeHtml(con)}</li>`).join("")}
              </ul>
            </div>
          </div>

          <div class="pros-cons-grid">
            <div class="card" style="padding:20px;">
              <h3 style="margin-top:0;">Who It Is For</h3>
              <p style="margin:0;color:var(--ink-muted);">${escapeHtml(product.whoItsFor)}</p>
            </div>
            <div class="card" style="padding:20px;">
              <h3 style="margin-top:0;">Who Should Skip It</h3>
              <p style="margin:0;color:var(--ink-muted);">${escapeHtml(product.whoShouldSkip)}</p>
            </div>
          </div>

          <h2>How It Compares in ${escapeHtml(product.category)}</h2>
          <div class="table-wrap" role="region" aria-label="Category comparison table" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Brand</th>
                  <th scope="col">Price Tier</th>
                  <th scope="col">Best For</th>
                  <th scope="col">Amazon</th>
                </tr>
              </thead>
              <tbody>
                <tr style="background:var(--primary-soft);">
                  <td><strong>${escapeHtml(product.name)} (Viewing)</strong></td>
                  <td>${escapeHtml(product.brand)}</td>
                  <td>${escapeHtml(product.tierLabel)}</td>
                  <td>${escapeHtml(product.bestFor.slice(0, 2).join(", "))}</td>
                  <td><a href="${product.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">Check price</a></td>
                </tr>
                ${siblings.map((s) => `<tr>
                  <td><a href="/products/${s.slug}.html">${escapeHtml(s.name)}</a></td>
                  <td>${escapeHtml(s.brand)}</td>
                  <td>${escapeHtml(s.tierLabel)}</td>
                  <td>${escapeHtml(s.bestFor.slice(0, 2).join(", "))}</td>
                  <td><a href="${s.affiliateUrl}" rel="nofollow sponsored noopener" target="_blank">Check price</a></td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>

        ${linkedGuides.length ? `
        <section style="margin-top:44px;">
          <h2>Related Care &amp; Buying Guides</h2>
          <div class="grid-3">
            ${linkedGuides.map((g) => `<article class="card"><div class="card-body">
              <div class="card-meta"><span class="pill pill-accent">${escapeHtml(g.type)}</span><span>${g.readingTime} min read</span></div>
              <h3 class="card-title"><a href="/guides/${g.slug}.html">${escapeHtml(g.title)}</a></h3>
              <p style="font-size:0.9rem;color:var(--ink-muted);">${escapeHtml(g.description)}</p>
            </div></article>`).join("")}
          </div>
        </section>` : ""}

        <section style="margin-top:44px;">
          <h2>More in ${escapeHtml(product.category)}</h2>
          <div class="grid-3">
            ${siblings.map((s, idx) => renderProductCard(s, idx)).join("")}
          </div>
        </section>
      </div>
    </section>`;

    writeOut(
      `products/${product.slug}.html`,
      renderLayout({
        title: `${product.name} Review`,
        description: `${product.verdict} Read our research-based pros, cons, features, and who should buy or skip the ${product.name}.`,
        canonicalPath: `/products/${product.slug}.html`,
        navActive: "shop",
        ogType: "article",
        bodyClass: "has-sticky-bar",
        stickyBarHtml: stickyBar,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_CONFIG.SITE_URL}/shop.html` },
              { "@type": "ListItem", position: 3, name: product.name, item: `${SITE_CONFIG.SITE_URL}/products/${product.slug}.html` },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: `${product.name} Research Review`,
            description: product.verdict,
            datePublished: SITE_CONFIG.LAST_UPDATED,
            dateModified: SITE_CONFIG.LAST_UPDATED,
            author: { "@type": "Organization", name: SITE_CONFIG.SITE_NAME },
            publisher: orgSchema,
          },
        ],
        content: productContent,
      })
    );
    registerUrl(`/products/${product.slug}.html`, "0.8", "monthly");
  }

  /* ---- PAGE 24: GUIDES INDEX ---- */
  const guideGroups = [
    { label: "Product Roundups", items: guides.filter((g) => g.type === "Roundup") },
    { label: "Practical How-To Guides", items: guides.filter((g) => g.type === "Guide") },
    { label: "Buying Guides", items: guides.filter((g) => g.type === "Buying Guide") },
  ];

  const guidesIndexContent = `
  <section class="section-tight">
    <div class="container">
      <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Guides &amp; Roundups</li></ol></nav>
      <h1>Cat Care Guides, Roundups &amp; Buying Blueprints</h1>
      <p class="section-sub" style="margin-bottom:18px;">Twelve thoroughly researched articles written for real indoor cat households—complete with comparison tables, honest trade-offs, and practical step-by-step routines.</p>
      ${renderDisclosureBar()}

      ${guideGroups.map((grp) => `
        <section style="margin:36px 0;">
          <h2>${escapeHtml(grp.label)}</h2>
          <div class="grid-3">
            ${grp.items.map((g) => `
              <article class="card">
                <div class="card-body">
                  <div class="card-meta">
                    <span class="pill pill-accent">${escapeHtml(g.type)}</span>
                    <span>${g.readingTime} min read &middot; ${g.lastReviewed}</span>
                  </div>
                  <h3 class="card-title"><a href="/guides/${g.slug}.html">${escapeHtml(g.title)}</a></h3>
                  <p style="font-size:0.93rem;color:var(--ink-muted);">${escapeHtml(g.description)}</p>
                  <div class="card-footer">
                    <a class="btn btn-secondary btn-sm" href="/guides/${g.slug}.html">Read Article ${ICONS.arrow}</a>
                  </div>
                </div>
              </article>`).join("")}
          </div>
        </section>`).join("")}
    </div>
  </section>`;

  writeOut(
    "guides/index.html",
    renderLayout({
      title: "Cat Care Guides & Product Roundups",
      description: "Read 12 research-based indoor cat guides covering scratching posts, water fountains, interactive toys, senior cat beds, shedding tools, and litter setups.",
      canonicalPath: "/guides/",
      navActive: "guides",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_CONFIG.SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_CONFIG.SITE_URL}/guides/` },
          ],
        },
      ],
      content: guidesIndexContent,
    })
  );
  registerUrl("/guides/", "0.9", "weekly");

  /* ---- PAGES 25–36: 12 INDIVIDUAL ARTICLE PAGES ---- */
  for (const guide of guides) {
    const featured = guide.featuredProducts.map((s) => productBySlug.get(s)).filter(Boolean);
    const related = guide.relatedGuides.map((s) => guideBySlug.get(s)).filter(Boolean);

    const faqHtml = guide.faq.length
      ? `<section id="faq" style="margin-top:40px;">
          <h2>Frequently Asked Questions</h2>
          <div class="faq-list">
            ${guide.faq.map((f) => `<details class="faq-item"><summary>${escapeHtml(f.q)}</summary><div class="faq-answer">${escapeHtml(f.a)}</div></details>`).join("")}
          </div>
        </section>`
      : "";

    const tocItems = [...guide.toc];
    if (featured.length) tocItems.push({ id: "featured-products", title: "Featured Products" });
    if (guide.faq.length) tocItems.push({ id: "faq", title: "Frequently Asked Questions" });

    const articleContent = `
    <section class="section-tight">
      <div class="container">
        <nav aria-label="Breadcrumb">
          <ol class="breadcrumbs">
            <li><a href="/">Home</a></li>
            <li><a href="/guides/">Guides</a></li>
            <li aria-current="page">${escapeHtml(guide.title)}</li>
          </ol>
        </nav>

        <header style="max-width:840px;margin-bottom:18px;">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px;">
            <span class="pill pill-accent">${escapeHtml(guide.type)}</span>
            <span class="pill pill-neutral">${escapeHtml(guide.category)}</span>
            <span style="font-size:0.86rem;color:var(--ink-muted);">Last reviewed: ${escapeHtml(guide.lastReviewed)} &middot; ${guide.readingTime} min read</span>
          </div>
          <h1>${escapeHtml(guide.title)}</h1>
          <p style="font-size:1.1rem;color:var(--ink-muted);">${escapeHtml(guide.description)}</p>
        </header>

        ${renderDisclosureBar()}

        <div class="article-layout">
          <aside class="toc-box" aria-label="Table of contents">
            <h2 class="toc-title">On This Page</h2>
            <ul class="toc-list">
              ${tocItems.map((item) => `<li><a href="#${item.id}">${escapeHtml(item.title)}</a></li>`).join("")}
            </ul>
          </aside>

          <article class="prose">
            <div class="verdict-box">
              <div class="verdict-box-title">Quick Verdict</div>
              <p style="margin:0;">${escapeHtml(guide.quickVerdict)}</p>
            </div>

            ${guide.html}

            ${featured.length ? `
            <section id="featured-products" style="margin-top:44px;">
              <h2>Featured Products in This Guide</h2>
              <div class="grid-2">
                ${featured.map((p, i) => renderProductCard(p, i)).join("")}
              </div>
            </section>` : ""}

            ${faqHtml}

            <aside class="disclosure-bar" style="margin-top:32px;">
              <div><strong>Veterinary Note:</strong> Content on Catastrophy is for general educational and product-research purposes only and is not veterinary advice. Always consult a licensed veterinarian regarding health, diet, or sudden behavior changes.</div>
            </aside>
          </article>
        </div>

        ${related.length ? `
        <section style="margin-top:48px;">
          <h2>Related Guides You Might Find Useful</h2>
          <div class="grid-3">
            ${related.map((rg) => `<article class="card"><div class="card-body">
              <div class="card-meta"><span class="pill pill-accent">${escapeHtml(rg.type)}</span><span>${rg.readingTime} min read</span></div>
              <h3 class="card-title"><a href="/guides/${rg.slug}.html">${escapeHtml(rg.title)}</a></h3>
              <p style="font-size:0.9rem;color:var(--ink-muted);">${escapeHtml(rg.description)}</p>
            </div></article>`).join("")}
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
          { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_CONFIG.SITE_URL}/guides/` },
          { "@type": "ListItem", position: 3, name: guide.title, item: `${SITE_CONFIG.SITE_URL}/guides/${guide.slug}.html` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: guide.lastReviewed,
        dateModified: guide.lastReviewed,
        author: { "@type": "Organization", name: SITE_CONFIG.SITE_NAME },
        publisher: orgSchema,
      },
    ];

    if (guide.faq.length) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: guide.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }

    writeOut(
      `guides/${guide.slug}.html`,
      renderLayout({
        title: guide.title,
        description: guide.description,
        canonicalPath: `/guides/${guide.slug}.html`,
        navActive: "guides",
        ogType: "article",
        jsonLd: schemas,
        content: articleContent,
      })
    );
    registerUrl(`/guides/${guide.slug}.html`, "0.85", "monthly");
  }

  /* ---- STATIC TRUST & LEGAL PAGES ---- */
  // ABOUT
  writeOut(
    "about.html",
    renderLayout({
      title: "About Catastrophy & Our Research Standards",
      description: "Learn how Catastrophy researches indoor cat gear, evaluates long-term owner feedback, and stays transparent about Amazon affiliate partnerships.",
      canonicalPath: "/about.html",
      navActive: "about",
      jsonLd: [orgSchema],
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">About</li></ol></nav>
          <article class="prose">
            <h1>About Catastrophy</h1>
            <p>Catastrophy exists to make shopping for indoor cats calmer, simpler, and less wasteful. Most cat owners know the frustration of buying a short scratching post that wobbles on day one or a noisy plastic gadget that ends up in a closet by week two. Our mission is to cut through hype and focus exclusively on dependable, low-risk cat supplies that earn lasting loyalty in real homes.</p>

            <h2>How We Research Products</h2>
            <p>We believe in complete honesty about our review process. Rather than claiming a lab full of testing machines, our recommendations are <strong>research-based editorial reviews</strong> built by studying:</p>
            <ul>
              <li><strong>Long-term owner feedback:</strong> We analyze patterns across hundreds and thousands of verified buyer reviews—looking specifically at what fails after six months, not just unboxing excitement.</li>
              <li><strong>Materials and safety:</strong> We favor hygienic materials like 304 stainless steel, glazed porcelain, woven sisal, natural wool, and solid non-electronic designs.</li>
              <li><strong>Strict category guardrails:</strong> We deliberately exclude ingestible cat food, treats, supplements, flea/tick medications, recalled products, and gimmick electronics with high failure rates.</li>
              <li><strong>Honest trade-offs:</strong> Every single review explains who should buy the item <em>and</em> who should skip it.</li>
            </ul>

            <h2>How Catastrophy Is Funded</h2>
            <p>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} When you click a product button and make a qualifying purchase on Amazon, we may earn a small referral commission at no additional cost to you. Commissions never influence whether a product makes our shortlist or how candidly we note its flaws. Read our full <a href="/disclaimer.html">Affiliate Disclosure</a>.</p>

            <h2>Not Veterinary Advice</h2>
            <p>Nothing published on Catastrophy is intended as veterinary diagnosis, medical advice, or treatment. Always partner with a licensed veterinarian for questions regarding your cat's health, nutrition, or sudden changes in behavior.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/about.html", "0.6", "monthly");

  // CONTACT
  writeOut(
    "contact.html",
    renderLayout({
      title: "Contact Catastrophy",
      description: "Reach the Catastrophy editorial team with corrections, product suggestions, or reader feedback.",
      canonicalPath: "/contact.html",
      navActive: "contact",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Contact</li></ol></nav>
          <article class="prose">
            <h1>Contact Us</h1>
            <p>Spotted an outdated product specification, a discontinued model, or a broken link? Have a question about one of our indoor cat care guides? We welcome thoughtful reader feedback and corrections.</p>

            <div class="grid-2" style="margin:24px 0;">
              <div class="card" style="padding:22px;">
                <span class="pill pill-accent" style="align-self:flex-start;margin-bottom:10px;">Editorial Email</span>
                <h2 style="margin:0 0 8px;font-size:1.25rem;">Direct Inbox</h2>
                <p style="color:var(--ink-muted);margin-bottom:12px;">For editorial corrections, accessibility feedback, or partnership inquiries:</p>
                <a class="btn btn-primary btn-sm" href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a>
              </div>
              <div class="card" style="padding:22px;">
                <span class="pill pill-neutral" style="align-self:flex-start;margin-bottom:10px;">Community</span>
                <h2 style="margin:0 0 8px;font-size:1.25rem;">Facebook Page</h2>
                <p style="color:var(--ink-muted);margin-bottom:12px;">Follow new cat care guides and community discussions on our page:</p>
                <a class="btn btn-secondary btn-sm" href="${escapeHtml(SITE_CONFIG.SOCIAL_FACEBOOK)}" rel="noopener noreferrer" target="_blank">Visit Catastrophy on Facebook ${ICONS.external}</a>
              </div>
            </div>

            <h2>Please Note</h2>
            <ul>
              <li>We do not accept payment in exchange for guaranteed positive reviews or shortlist placements.</li>
              <li>We cannot offer individual veterinary medical guidance by email—please contact your local veterinarian or emergency clinic for urgent pet health concerns.</li>
            </ul>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/contact.html", "0.5", "yearly");

  // AFFILIATE DISCLOSURE (keeps /disclaimer.html working!)
  writeOut(
    "disclaimer.html",
    renderLayout({
      title: "Affiliate Disclosure & Editorial Transparency",
      description: "Amazon Associates affiliate disclosure, FTC compliance statement, and veterinary disclaimer for Catastrophy.",
      canonicalPath: "/disclaimer.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Affiliate Disclosure</li></ol></nav>
          <article class="prose">
            <h1>Affiliate Disclosure &amp; Editorial Transparency</h1>
            <p style="color:var(--ink-muted);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>

            <div class="verdict-box">
              <div class="verdict-box-title">Required Amazon Associates Disclosure</div>
              <p style="margin:0;"><strong>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)}</strong></p>
            </div>

            <h2>1. Amazon Services LLC Associates Program</h2>
            <p>${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}) participates in the Amazon Services LLC Associates Program, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to Amazon.com.</p>
            <p>When you click an outbound product button on our site (such as "Check current price on Amazon") and complete a qualifying purchase, Amazon pays us a modest referral commission. This comes at <strong>zero extra cost</strong> to you—the price you pay on Amazon is identical whether you use our link or visit Amazon directly.</p>

            <h2>2. Editorial Independence &amp; Research Methodology</h2>
            <p>Our product shortlists and care guides are based on independent research into product specifications, materials, safety patterns, and verified long-term owner feedback. We do not claim personal laboratory testing unless explicitly stated, and we never fabricate user reviews, star ratings, or testimonials.</p>

            <h2>3. Pricing &amp; Availability Notice</h2>
            <p>Product prices, availability, and seller terms on Amazon change frequently. For that reason, we intentionally avoid publishing exact dollar prices, discount claims, or live stock guarantees—we display general price tiers (Budget-Friendly, Mid-Range, Premium) and link directly to Amazon so you can verify current details before purchasing.</p>

            <h2>4. Veterinary &amp; Pet Health Disclaimer</h2>
            <p>All articles, product comparisons, and care tips on ${escapeHtml(SITE_CONFIG.SITE_NAME)} are published strictly for general informational and educational purposes. <strong>They are not a substitute for professional veterinary advice, diagnosis, or treatment.</strong> Always consult a licensed veterinarian regarding your cat's health, nutrition, or behavioral changes.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/disclaimer.html", "0.5", "yearly");

  // PRIVACY POLICY
  writeOut(
    "privacy-policy.html",
    renderLayout({
      title: "Privacy Policy",
      description: "How Catastrophy handles browser storage, outbound Amazon affiliate links, and visitor privacy.",
      canonicalPath: "/privacy-policy.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Privacy Policy</li></ol></nav>
          <article class="prose">
            <h1>Privacy Policy</h1>
            <p style="color:var(--ink-muted);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>

            <p>${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}) is designed as a lightweight, privacy-respecting static website. We do not require user accounts, do not sell personal data, and do not load third-party ad-network trackers.</p>

            <h2>1. Local Browser Storage</h2>
            <p>To make the site comfortable to browse, we store three small preferences solely inside your own browser's <code>localStorage</code> (never transmitted to our servers):</p>
            <ul>
              <li><code>catastrophy_theme</code> — remembers your light or dark theme preference.</li>
              <li><code>catastrophy_favorites_v1</code> — remembers products you save to your personal shortlist.</li>
              <li><code>catastrophy_cookie_ack_v1</code> — remembers when you dismiss the privacy notice banner.</li>
            </ul>
            <p>You can clear these entries at any time through your browser settings.</p>

            <h2>2. Outbound Amazon Affiliate Links</h2>
            <p>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} When you click an outbound link to Amazon.com, Amazon may place cookies on your browser in accordance with Amazon's own Privacy Notice to attribute qualifying purchases. We do not receive your name, address, payment details, or personal order identity from Amazon.</p>

            <h2>3. Hosting &amp; Server Logs</h2>
            <p>This website is hosted on GitHub Pages. GitHub may collect standard technical connection logs (such as IP address and browser user-agent) as described in the GitHub Privacy Statement to deliver pages reliably and prevent abuse.</p>

            <h2>4. Contacting Us</h2>
            <p>If you contact us by email at <a href="mailto:${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}">${escapeHtml(SITE_CONFIG.CONTACT_EMAIL)}</a>, we use your email address solely to reply to your inquiry and never share it with third-party marketers.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/privacy-policy.html", "0.4", "yearly");

  // TERMS OF SERVICE
  writeOut(
    "terms.html",
    renderLayout({
      title: "Terms of Service",
      description: "Terms of use, intellectual property notice, and disclaimers for using Catastrophy.",
      canonicalPath: "/terms.html",
      content: `
      <section class="section-tight">
        <div class="container">
          <nav aria-label="Breadcrumb"><ol class="breadcrumbs"><li><a href="/">Home</a></li><li aria-current="page">Terms of Service</li></ol></nav>
          <article class="prose">
            <h1>Terms of Service</h1>
            <p style="color:var(--ink-muted);">Last updated: ${SITE_CONFIG.LAST_UPDATED}</p>

            <p>By accessing and reading ${escapeHtml(SITE_CONFIG.SITE_NAME)} (${escapeHtml(SITE_CONFIG.DOMAIN)}), you agree to the following straightforward terms.</p>

            <h2>1. Informational Content Only</h2>
            <p>All product reviews, comparisons, and cat care guides on this site are provided for general educational and shopping-research purposes. We make reasonable efforts to keep product specs accurate, but manufacturers update designs and materials without notice. Always confirm current specifications, dimensions, and safety instructions directly on the retailer's listing before purchasing.</p>

            <h2>2. No Veterinary Advice</h2>
            <p>Content on ${escapeHtml(SITE_CONFIG.SITE_NAME)} does not constitute veterinary medical advice. Always consult a licensed veterinarian for questions regarding your cat's health or safety.</p>

            <h2>3. Third-Party Retailers &amp; Affiliate Links</h2>
            <p>${escapeHtml(SITE_CONFIG.AMAZON_DISCLOSURE)} Purchases made after clicking outbound links are completed exclusively between you and the third-party retailer (Amazon.com). We do not process payments, ship orders, or manage returns.</p>

            <h2>4. Intellectual Property</h2>
            <p>Original editorial copy, site code, and custom layouts on ${escapeHtml(SITE_CONFIG.SITE_NAME)} are owned by ${escapeHtml(SITE_CONFIG.SITE_NAME)} and may not be republished in bulk without permission. All third-party brand and product names belong to their respective trademark owners and are referenced strictly for identification and editorial review.</p>

            <h2>5. Limitation of Liability</h2>
            <p>This website is provided "as is" without warranties of any kind. To the fullest extent permitted by law, ${escapeHtml(SITE_CONFIG.SITE_NAME)} is not liable for any direct or indirect damages arising from your use of the site or third-party products.</p>
          </article>
        </div>
      </section>`,
    })
  );
  registerUrl("/terms.html", "0.4", "yearly");

  // 404 PAGE
  writeOut(
    "404.html",
    renderLayout({
      title: "Page Not Found (404)",
      description: "The page you looked for could not be found on Catastrophy. Browse our 20 researched cat products or 12 care guides.",
      canonicalPath: "/404.html",
      content: `
      <section class="section">
        <div class="container" style="max-width:660px;text-align:center;">
          <span class="pill pill-primary" style="margin-bottom:14px;">Error 404</span>
          <h1>Looks Like a Cat Knocked This Page Off the Shelf.</h1>
          <p style="color:var(--ink-muted);margin-bottom:26px;">The page you requested may have moved during our site refresh. You can browse our curated product directory, read our care guides, or take the 30-second product finder quiz.</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
            <a class="btn btn-primary" href="/">Back to Home</a>
            <a class="btn btn-secondary" href="/shop.html">Browse 20 Products</a>
            <a class="btn btn-secondary" href="/guides/">Read Care Guides</a>
          </div>
        </div>
      </section>`,
    })
  );

  // ROBOTS.TXT
  writeOut(
    "robots.txt",
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_CONFIG.SITE_URL}/sitemap.xml\n`
  );

  // SITEMAP.XML
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  writeOut("sitemap.xml", sitemapXml);

  console.log(`Build complete! Generated ${sitemapUrls.length} canonical pages + 404.html, robots.txt, sitemap.xml, search-index.json.`);
}

build();
