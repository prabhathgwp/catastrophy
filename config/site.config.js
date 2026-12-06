// Single source of truth for Catastrophy Magazine & Cat Store
export const SITE_CONFIG = {
  SITE_NAME: "Catastrophy",
  SITE_TAGLINE: "A little more purr in your day — cat stories, care & curated finds",
  SITE_URL: "https://catastrophy.protechsystems.lk",
  DOMAIN: "catastrophy.protechsystems.lk",

  // Amazon US Affiliate & Marketplace Configuration (Single Source of Truth)
  AMAZON_TAG: "catastrophy02-20",
  AMAZON_DISCLOSURE: "As an Amazon Associate I earn from qualifying purchases.",
  PRIMARY_MARKETPLACE: "US",

  // Blogger Integration (Server-side configured via env; never exposes private keys to frontend)
  BLOGGER: {
    ENABLED: true,
    BLOG_ID_ENV: "CATASTROPHY_BLOGGER_BLOG_ID",
    FEED_URL_ENV: "CATASTROPHY_BLOGGER_FEED_URL",
    API_KEY_ENV: "BLOGGER_API_KEY",
    CACHE_FILE: "data/blogger-cache.json",
    // Hard safety denylist — never ingest unrelated publications
    BLOCKED_TERMS: ["global news pulse", "globalnewspulse", "gnewspulse"],
  },

  // Feature flags
  ADS_ENABLED: false,
  NEWSLETTER_ENDPOINT: "",

  // Contact & Brand metadata
  CONTACT_EMAIL: "editorial@catastrophy.protechsystems.lk",
  SOCIAL_FACEBOOK: "https://facebook.com/755219111014730",
  LAST_UPDATED: "2026-12-06",
  COPYRIGHT_YEAR: "2026",
};

export function buildAmazonUrl(asin, marketplace = "US") {
  const hosts = {
    US: "www.amazon.com",
    UK: "www.amazon.co.uk",
    CA: "www.amazon.ca",
    DE: "www.amazon.de",
  };
  const host = hosts[marketplace] || hosts.US;
  return `https://${host}/dp/${encodeURIComponent(asin)}?tag=${SITE_CONFIG.AMAZON_TAG}`;
}
