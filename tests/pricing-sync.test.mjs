import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

import { PaapiClient, normalizePaapiItem, signAwsV4Request } from "../scripts/pricing/paapi-client.mjs";
import {
  createInitialPricingState,
  syncProductPrices,
  resolveProductPricingView,
} from "../scripts/pricing/price-sync-service.mjs";
import { getMarketplaceConfig } from "../scripts/pricing/marketplace-config.mjs";
import { syncBloggerFeed, normalizeBloggerJsonFeed, isBlockedSource } from "../scripts/sync-blogger.mjs";

const SAMPLE_PRODUCTS = [
  { slug: "catstages-tower-of-tracks", name: "Catstages Tower of Tracks", brand: "Catstages", asin: "B00DT2WL26", priceTier: "budget" },
  { slug: "smartcat-ultimate-scratching-post", name: "SmartCat Ultimate Scratching Post", brand: "SmartCat", asin: "B000634MH8", priceTier: "premium" },
];

const NOOP_SLEEP = async () => {};

function mockResponse(status, jsonBody) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => jsonBody,
  };
}

test("0. AWS SigV4 signs PA-API requests without leaking secret key in headers", () => {
  const secret = "SUPER_SECRET_TEST_KEY_999";
  const headers = signAwsV4Request({
    accessKey: "AKIA_TEST_KEY",
    secretKey: secret,
    host: "webservices.amazon.com",
    region: "us-east-1",
    path: "/paapi5/getitems",
    target: "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems",
    payload: "{}",
    amzDate: "20261206T120000Z",
  });
  assert.match(headers.Authorization, /^AWS4-HMAC-SHA256 Credential=AKIA_TEST_KEY\/20261206\/us-east-1\/ProductAdvertisingAPI\/aws4_request/);
  assert.ok(!headers.Authorization.includes(secret), "Secret key must never appear in Authorization header");
});

test("1. Successful USD price retrieval + verified discount calculation", async () => {
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () =>
      mockResponse(200, {
        ItemsResult: {
          Items: [
            {
              ASIN: "B00DT2WL26",
              DetailPageURL: "https://www.amazon.com/dp/B00DT2WL26?tag=catastrophy02-20",
              ItemInfo: { Title: { DisplayValue: "Catstages Tower of Tracks" }, ByLineInfo: { Brand: { DisplayValue: "Catstages" } } },
              Images: { Primary: { Large: { URL: "https://m.media-amazon.com/images/I/mock.jpg" } } },
              Offers: {
                Listings: [
                  {
                    Price: { Amount: 14.99, Currency: "USD" },
                    SavingBasis: { Amount: 19.99, Currency: "USD" },
                    Availability: { Message: "In Stock", Type: "Now" },
                  },
                ],
              },
            },
            {
              ASIN: "B000634MH8",
              DetailPageURL: "https://www.amazon.com/dp/B000634MH8?tag=catastrophy02-20",
              Offers: {
                Listings: [
                  {
                    Price: { Amount: 59.95, Currency: "USD" },
                    Availability: { Message: "In Stock", Type: "Now" },
                  },
                ],
              },
            },
          ],
        },
      }),
  });

  const now = new Date("2026-12-06T12:00:00.000Z");
  const { state, summary } = await syncProductPrices({
    products: SAMPLE_PRODUCTS,
    state: createInitialPricingState("US"),
    client,
    force: true,
    now,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(summary.updated, 2);
  assert.equal(summary.failed, 0);
  assert.equal(state.operationalStatus, "operational");

  const view1 = resolveProductPricingView(SAMPLE_PRODUCTS[0], state, now.getTime());
  assert.equal(view1.isVerified, true);
  assert.equal(view1.formattedPrice, "$14.99");
  assert.equal(view1.formattedListPrice, "$19.99");
  assert.equal(view1.verifiedDiscountPercent, 25);

  const view2 = resolveProductPricingView(SAMPLE_PRODUCTS[1], state, now.getTime());
  assert.equal(view2.isVerified, true);
  assert.equal(view2.formattedPrice, "$59.95");
  assert.equal(view2.verifiedDiscountPercent, null);
});

test("2. Missing prices safely fall back to 'Check current price on Amazon'", async () => {
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () =>
      mockResponse(200, {
        ItemsResult: {
          Items: [
            {
              ASIN: "B00DT2WL26",
              Offers: { Listings: [{ Availability: { Message: "In Stock" } }] },
            },
          ],
        },
      }),
  });

  const { state } = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: createInitialPricingState("US"),
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  const view = resolveProductPricingView(SAMPLE_PRODUCTS[0], state);
  assert.equal(view.isVerified, false);
  assert.equal(view.formattedPrice, null);
  assert.equal(view.fallbackLabel, "Check current price on Amazon");
});

test("3. Stale prices expire automatically after maxPriceAgeHours (24h)", () => {
  const state = createInitialPricingState("US");
  state.products.B00DT2WL26 = {
    asin: "B00DT2WL26",
    currency: "USD",
    status: "verified",
    currentPrice: 14.99,
    lastVerifiedAt: "2026-12-04T00:00:00.000Z", // > 48 hours old
  };

  const nowMs = Date.parse("2026-12-06T12:00:00.000Z");
  const view = resolveProductPricingView(SAMPLE_PRODUCTS[0], state, nowMs);
  assert.equal(view.status, "stale");
  assert.equal(view.isVerified, false);
  assert.equal(view.formattedPrice, null);
  assert.equal(view.fallbackLabel, "Check current price on Amazon");
});

test("4. Currency validation rejects non-USD prices for US marketplace", async () => {
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () =>
      mockResponse(200, {
        ItemsResult: {
          Items: [
            {
              ASIN: "B00DT2WL26",
              Offers: { Listings: [{ Price: { Amount: 14.99, Currency: "EUR" } }] },
            },
          ],
        },
      }),
  });

  const { state, summary } = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: createInitialPricingState("US"),
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(summary.updated, 0);
  assert.equal(summary.failed, 1);
  assert.match(state.products.B00DT2WL26.lastError, /Currency mismatch/i);
  assert.equal(resolveProductPricingView(SAMPLE_PRODUCTS[0], state).isVerified, false);
});

test("5. API rate limit (HTTP 429) retries with backoff and recovers on retry", async () => {
  let calls = 0;
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    baseBackoffMs: 1,
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () => {
      calls++;
      if (calls < 3) return mockResponse(429, { Errors: [{ Code: "TooManyRequests" }] });
      return mockResponse(200, {
        ItemsResult: {
          Items: [
            {
              ASIN: "B00DT2WL26",
              Offers: { Listings: [{ Price: { Amount: 15.5, Currency: "USD" } }] },
            },
          ],
        },
      });
    },
  });

  const { state, summary } = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: createInitialPricingState("US"),
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(calls, 3);
  assert.equal(summary.updated, 1);
  assert.equal(state.products.B00DT2WL26.currentPrice, 15.5);
});

test("6. Authentication failure (HTTP 401/403) preserves records and hides secrets", async () => {
  const secretVal = "TOP_SECRET_DO_NOT_LEAK_XYZ";
  const seedState = createInitialPricingState("US");
  seedState.products.B00DT2WL26 = {
    asin: "B00DT2WL26",
    currency: "USD",
    status: "verified",
    currentPrice: 14.99,
    lastVerifiedAt: "2026-12-06T08:00:00.000Z",
    apiTitle: "Preserved Title",
  };

  const client = new PaapiClient({
    accessKey: "AKIA_BAD",
    secretKey: secretVal,
    partnerTag: "catastrophy02-20",
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () => mockResponse(403, { Errors: [{ Message: `Forbidden for ${secretVal}` }] }),
  });

  const { state } = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: seedState,
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(state.products.B00DT2WL26.apiTitle, "Preserved Title");
  assert.equal(state.products.B00DT2WL26.status, "stale");
  assert.ok(!JSON.stringify(state).includes(secretVal), "Secret must never be persisted in error logs");
});

test("7. Network timeout preserves records and marks affected item stale/unverified", async () => {
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    maxRetries: 1,
    baseBackoffMs: 1,
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () => {
      const err = new Error("Aborted");
      err.name = "AbortError";
      throw err;
    },
  });

  const { state, summary } = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: createInitialPricingState("US"),
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(summary.failed, 1);
  assert.equal(state.operationalStatus, "degraded");
  assert.equal(state.products.B00DT2WL26.status, "unverified");
  assert.match(state.products.B00DT2WL26.lastError, /timed out/i);
});

test("8. Product removal or out-of-stock unavailability disables price display", async () => {
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () =>
      mockResponse(200, {
        ItemsResult: {
          Items: [
            {
              ASIN: "B000634MH8",
              Offers: {
                Listings: [
                  {
                    Price: { Amount: 59.95, Currency: "USD" },
                    Availability: { Message: "Currently unavailable.", Type: "OutOfStock" },
                  },
                ],
              },
            },
          ],
        },
        Errors: [{ Code: "InvalidParameterValue", Message: "ItemId B00DT2WL26 is not accessible" }],
      }),
  });

  const { state } = await syncProductPrices({
    products: SAMPLE_PRODUCTS,
    state: createInitialPricingState("US"),
    client,
    force: true,
    sleepImpl: NOOP_SLEEP,
  });

  assert.equal(state.products.B00DT2WL26.status, "unavailable");
  assert.equal(state.products.B000634MH8.status, "unavailable");
  assert.equal(resolveProductPricingView(SAMPLE_PRODUCTS[0], state).isVerified, false);
  assert.equal(resolveProductPricingView(SAMPLE_PRODUCTS[1], state).isVerified, false);
});

test("9. Automatic recovery after temporary failure restores verified pricing", async () => {
  let failing = true;
  const client = new PaapiClient({
    accessKey: "AKIA_MOCK",
    secretKey: "SECRET_MOCK",
    partnerTag: "catastrophy02-20",
    maxRetries: 0,
    sleepImpl: NOOP_SLEEP,
    fetchImpl: async () => {
      if (failing) return mockResponse(503, {});
      return mockResponse(200, {
        ItemsResult: {
          Items: [{ ASIN: "B00DT2WL26", Offers: { Listings: [{ Price: { Amount: 16.0, Currency: "USD" } }] } }],
        },
      });
    },
  });

  const t1 = new Date("2026-12-06T10:00:00.000Z");
  const run1 = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: createInitialPricingState("US"),
    client,
    force: true,
    now: t1,
    sleepImpl: NOOP_SLEEP,
  });
  assert.equal(run1.state.operationalStatus, "degraded");

  failing = false;
  const t2 = new Date("2026-12-06T11:00:00.000Z");
  const run2 = await syncProductPrices({
    products: [SAMPLE_PRODUCTS[0]],
    state: run1.state,
    client,
    force: true,
    now: t2,
    sleepImpl: NOOP_SLEEP,
  });
  assert.equal(run2.state.operationalStatus, "operational");
  assert.equal(resolveProductPricingView(SAMPLE_PRODUCTS[0], run2.state, t2.getTime()).formattedPrice, "$16.00");
});

test("10. Incorrect or malformed product data is safely rejected", () => {
  const mp = getMarketplaceConfig("US");
  assert.equal(normalizePaapiItem(null, mp).valid, false);
  assert.equal(normalizePaapiItem({ ASIN: "BAD" }, mp).valid, false);
  assert.equal(
    normalizePaapiItem(
      { ASIN: "B00DT2WL26", Offers: { Listings: [{ Price: { Amount: -5, Currency: "USD" } }] } },
      mp
    ).valid,
    false
  );
});

test("11. Blogger sync rejects Global News Pulse and retains valid cache on outage", async () => {
  assert.equal(isBlockedSource("Global News Pulse", "https://globalnewspulse.blogspot.com", ""), true);
  assert.equal(isBlockedSource("Catastrophy", "https://catastrophy-cats.blogspot.com", ""), false);

  assert.throws(() => {
    normalizeBloggerJsonFeed({
      feed: { title: { $t: "Global News Pulse" }, entry: [] },
    });
  }, /Rejected unrelated Blogger source/);

  const tmpCache = path.join(os.tmpdir(), `catastrophy-blogger-test-${Date.now()}.json`);
  try {
    // First sync succeeds
    const good = await syncBloggerFeed({
      blogId: "1234567890",
      cachePath: tmpCache,
      fetchImpl: async () =>
        mockResponse(200, {
          feed: {
            title: { $t: "Catastrophy Official Blog" },
            entry: [
              {
                id: { $t: "post-1" },
                title: { $t: "Why Tabby Cats Love Afternoon Windowsills" },
                published: { $t: "2026-12-06T08:00:00Z" },
                link: [{ rel: "alternate", href: "https://catastrophy.blogspot.com/2026/12/tabby-windowsills.html" }],
                category: [{ term: "Cat Behaviour" }],
                content: { $t: "<p>A sunny afternoon nap beside a warm window pane is pure feline bliss.</p>" },
              },
            ],
          },
        }),
    });
    assert.equal(good.status, "active");
    assert.equal(good.posts.length, 1);

    // Second sync hits outage -> retains cached post!
    const outage = await syncBloggerFeed({
      blogId: "1234567890",
      cachePath: tmpCache,
      fetchImpl: async () => mockResponse(503, {}),
    });
    assert.equal(outage.status, "cached_fallback");
    assert.equal(outage.posts.length, 1);
    assert.equal(outage.posts[0].title, "Why Tabby Cats Love Afternoon Windowsills");
  } finally {
    if (fs.existsSync(tmpCache)) fs.unlinkSync(tmpCache);
  }
});
