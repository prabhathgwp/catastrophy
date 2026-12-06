#!/usr/bin/env node
// Server-side Catastrophy Blogger Feed Synchronizer
// Strictly enforces Catastrophy-only source validation (rejects Global News Pulse or unrelated blogs),
// caches valid articles in data/blogger-cache.json, and retains last valid cache on temporary outages.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_CONFIG } from "../config/site.config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
export const BLOGGER_CACHE_PATH = path.join(ROOT, SITE_CONFIG.BLOGGER.CACHE_FILE);

export function createEmptyBloggerCache() {
  return {
    schemaVersion: 1,
    status: "not_configured", // active | cached_fallback | not_configured | source_rejected
    blogId: null,
    blogName: null,
    lastAttemptAt: null,
    lastSuccessfulSyncAt: null,
    lastError: null,
    posts: [],
  };
}

export function loadBloggerCache(cachePath = BLOGGER_CACHE_PATH) {
  if (!fs.existsSync(cachePath)) return createEmptyBloggerCache();
  try {
    return { ...createEmptyBloggerCache(), ...JSON.parse(fs.readFileSync(cachePath, "utf8")) };
  } catch {
    return createEmptyBloggerCache();
  }
}

export function saveBloggerCache(cache, cachePath = BLOGGER_CACHE_PATH) {
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + "\n", "utf8");
}

export function isBlockedSource(blogTitle = "", blogUrl = "", postUrl = "") {
  const haystack = `${blogTitle} ${blogUrl} ${postUrl}`.toLowerCase();
  return SITE_CONFIG.BLOGGER.BLOCKED_TERMS.some((term) => haystack.includes(term.toLowerCase()));
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFirstImage(html) {
  const m = String(html || "").match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

function mapCategory(labels = []) {
  const joined = labels.join(" ").toLowerCase();
  if (/breed/.test(joined)) return "Cat Breeds";
  if (/health|vet|senior|hygiene|litter/.test(joined)) return "Cat Health";
  if (/nutrition|food|water|hydrat|diet|feed/.test(joined)) return "Cat Nutrition";
  if (/behavio|scratch|enrich|play|train/.test(joined)) return "Cat Behaviour";
  if (/funny|humor|quirk|meme/.test(joined)) return "Funny Cats";
  if (/fact|science|whisker|purr/.test(joined)) return "Cat Facts";
  return "Cat Care";
}

export function normalizeBloggerJsonFeed(payload, fallbackBlogId = null) {
  // Supports both Blogger API v3 (`items`) and Blogger JSON-in-script feed (`feed.entry`)
  const blogTitle = payload?.feed?.title?.$t || payload?.blog?.name || "Catastrophy";
  const blogLink =
    payload?.feed?.link?.find?.((l) => l.rel === "alternate")?.href ||
    payload?.blog?.url ||
    "";

  if (isBlockedSource(blogTitle, blogLink, "")) {
    const err = new Error(`Rejected unrelated Blogger source: "${blogTitle}"`);
    err.code = "BLOCKED_SOURCE";
    throw err;
  }

  const rawEntries = Array.isArray(payload?.items)
    ? payload.items
    : Array.isArray(payload?.feed?.entry)
      ? payload.feed.entry
      : [];

  const seenUrls = new Set();
  const posts = [];

  for (const entry of rawEntries) {
    const title = entry.title?.$t || entry.title || "";
    const canonicalUrl =
      entry.url ||
      entry.link?.find?.((l) => l.rel === "alternate")?.href ||
      "";
    if (!title || !canonicalUrl) continue;
    if (isBlockedSource(blogTitle, blogLink, canonicalUrl)) continue;
    if (seenUrls.has(canonicalUrl)) continue;
    seenUrls.add(canonicalUrl);

    const htmlBody = entry.content?.$t || entry.content || entry.summary?.$t || "";
    const text = stripHtml(htmlBody);
    const excerpt = text.length > 180 ? `${text.slice(0, 177).trim()}...` : text;
    const labels = Array.isArray(entry.labels)
      ? entry.labels
      : Array.isArray(entry.category)
        ? entry.category.map((c) => c.term).filter(Boolean)
        : [];
    const publishedRaw = entry.published?.$t || entry.published || new Date().toISOString();
    const publishedDate = String(publishedRaw).slice(0, 10);
    const updatedDate = String(entry.updated?.$t || entry.updated || publishedRaw).slice(0, 10);
    const image =
      entry.images?.[0]?.url ||
      entry.media$thumbnail?.url?.replace(/\/s72-c\//, "/w940/") ||
      extractFirstImage(htmlBody) ||
      null;

    posts.push({
      id: entry.id?.$t || entry.id || canonicalUrl,
      slug: `blogger-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64)}`,
      source: "blogger",
      title: String(title).trim(),
      excerpt,
      category: mapCategory(labels),
      labels,
      publishedDate,
      updatedDate,
      canonicalUrl,
      image,
      imageAlt: `${String(title).trim()} — Catastrophy story`,
      author: entry.author?.displayName || entry.author?.[0]?.name?.$t || "Catastrophy Editorial",
      readingTime: Math.max(3, Math.round(text.split(/\s+/).filter(Boolean).length / 180)),
      blogId: fallbackBlogId,
    });
  }

  posts.sort((a, b) => String(b.publishedDate).localeCompare(String(a.publishedDate)));
  return { blogTitle, blogLink, posts };
}

export async function syncBloggerFeed({
  blogId = process.env[SITE_CONFIG.BLOGGER.BLOG_ID_ENV] || "",
  feedUrl = process.env[SITE_CONFIG.BLOGGER.FEED_URL_ENV] || "",
  apiKey = process.env[SITE_CONFIG.BLOGGER.API_KEY_ENV] || "",
  cachePath = BLOGGER_CACHE_PATH,
  fetchImpl = globalThis.fetch,
  now = new Date(),
} = {}) {
  const prevCache = loadBloggerCache(cachePath);
  const nowIso = now.toISOString();

  let targetUrl = "";
  if (blogId && apiKey) {
    targetUrl = `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(blogId)}/posts?key=${encodeURIComponent(apiKey)}&maxResults=30&fetchImages=true`;
  } else if (feedUrl) {
    const clean = feedUrl.trim();
    if (isBlockedSource("", clean, "")) {
      const rejected = {
        ...prevCache,
        status: "source_rejected",
        lastAttemptAt: nowIso,
        lastError: "Blocked unrelated blog URL (Global News Pulse or denylisted source).",
      };
      saveBloggerCache(rejected, cachePath);
      return rejected;
    }
    targetUrl = clean.includes("alt=json") ? clean : `${clean.replace(/\/$/, "")}/feeds/posts/default?alt=json&max-results=30`;
  } else if (blogId) {
    targetUrl = `https://www.blogger.com/feeds/${encodeURIComponent(blogId)}/posts/default?alt=json&max-results=30`;
  }

  if (!targetUrl) {
    const unconfigured = {
      ...prevCache,
      status: prevCache.posts.length ? "cached_fallback" : "not_configured",
      lastAttemptAt: nowIso,
      lastError: "CATASTROPHY_BLOGGER_BLOG_ID / CATASTROPHY_BLOGGER_FEED_URL not configured in server environment.",
    };
    saveBloggerCache(unconfigured, cachePath);
    return unconfigured;
  }

  try {
    const res = await fetchImpl(targetUrl, {
      headers: { Accept: "application/json", "User-Agent": "Catastrophy-Editorial-Sync/1.0" },
    });
    if (!res.ok) throw new Error(`Blogger feed HTTP ${res.status}`);
    const payload = await res.json();
    const parsed = normalizeBloggerJsonFeed(payload, blogId || null);

    const updated = {
      schemaVersion: 1,
      status: "active",
      blogId: blogId || null,
      blogName: parsed.blogTitle,
      lastAttemptAt: nowIso,
      lastSuccessfulSyncAt: nowIso,
      lastError: null,
      posts: parsed.posts,
    };
    saveBloggerCache(updated, cachePath);
    return updated;
  } catch (err) {
    // Retain last valid cached posts on temporary Blogger outage!
    const fallback = {
      ...prevCache,
      status: err.code === "BLOCKED_SOURCE" ? "source_rejected" : "cached_fallback",
      lastAttemptAt: nowIso,
      lastError: String(err.message || err).replace(apiKey || "__NO_KEY__", "[REDACTED]"),
    };
    saveBloggerCache(fallback, cachePath);
    return fallback;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await syncBloggerFeed();
  console.log("[Blogger Sync]", JSON.stringify({ status: result.status, posts: result.posts.length, lastError: result.lastError }));
}
