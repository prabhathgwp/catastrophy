// Single source of truth for Catastrophy static site build
export const SITE_CONFIG = {
  SITE_NAME: "Catastrophy",
  SITE_TAGLINE: "Thoughtful, Research-Backed Gear Reviews for Indoor Cats",
  SITE_URL: "https://catastrophy.protechsystems.lk",
  DOMAIN: "catastrophy.protechsystems.lk",

  // Affiliate configuration (defined in ONE place)
  AMAZON_TAG: "catastrophy02-20",
  AMAZON_DISCLOSURE: "As an Amazon Associate I earn from qualifying purchases.",

  // Feature flags (both OFF until explicitly configured)
  ADS_ENABLED: false,
  NEWSLETTER_ENDPOINT: "", // Set to your Formspree / Buttondown / ConvertKit endpoint to enable newsletter UI

  // Contact & Brand metadata (update CONTACT_EMAIL before Amazon submission)
  CONTACT_EMAIL: "editorial@catastrophy.protechsystems.lk",
  SOCIAL_FACEBOOK: "https://facebook.com/755219111014730",
  LAST_UPDATED: "2026-12-05",
  COPYRIGHT_YEAR: "2026",
};

export function buildAmazonUrl(asin) {
  return `https://www.amazon.com/dp/${encodeURIComponent(asin)}?tag=${SITE_CONFIG.AMAZON_TAG}`;
}
