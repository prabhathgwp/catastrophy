#!/usr/bin/env node
// Secure CLI administrative controller for Catastrophy Amazon US Pricing Sync
// Usage:
//   node scripts/pricing/admin.mjs status
//   node scripts/pricing/admin.mjs sync [--force]
//   node scripts/pricing/admin.mjs refresh --asin B00DT2WL26
//   node scripts/pricing/admin.mjs failed
//   node scripts/pricing/admin.mjs config --interval 12 --max-age 24

import fs from "node:fs";
import {
  DEFAULT_PRODUCTS_PATH,
  DEFAULT_PRICING_STATE_PATH,
  loadPricingState,
  savePricingState,
  syncProductPrices,
  resolveProductPricingView,
} from "./price-sync-service.mjs";
import { PaapiClient } from "./paapi-client.mjs";
import { PRICING_POLICY } from "./marketplace-config.mjs";

const [cmd = "status", ...args] = process.argv.slice(2);
const products = JSON.parse(fs.readFileSync(DEFAULT_PRODUCTS_PATH, "utf8"));
const state = loadPricingState(DEFAULT_PRICING_STATE_PATH);

function printStatus(currentState = state) {
  const counts = { verified: 0, stale: 0, unverified: 0, unavailable: 0, missing_price: 0 };
  for (const p of products) {
    const view = resolveProductPricingView(p, currentState);
    counts[view.status] = (counts[view.status] || 0) + 1;
  }
  console.log("=== Catastrophy Amazon US Pricing Status ===");
  console.log(`Marketplace:          ${currentState.marketplace} (${currentState.currency})`);
  console.log(`Partner Tag:          ${currentState.partnerTag}`);
  console.log(`Operational Status:   ${currentState.operationalStatus}`);
  console.log(`Sync Interval:        Every ${currentState.config.syncIntervalHours}h (Max price age: ${currentState.config.maxPriceAgeHours}h)`);
  console.log(`Last Attempt:         ${currentState.lastAttemptAt || "Never"}`);
  console.log(`Last Successful Sync: ${currentState.lastSuccessfulSyncAt || "Never"}`);
  console.log(`Catalog Breakdown:    ${JSON.stringify(counts)}`);
  if (currentState.lastError) {
    console.log(`Last Error:           [${currentState.lastError.code}] ${currentState.lastError.message}`);
  }
}

if (cmd === "status") {
  printStatus();
} else if (cmd === "failed") {
  const failed = products
    .map((p) => ({ asin: p.asin, name: p.name, rec: state.products[p.asin] }))
    .filter((x) => !x.rec || x.rec.status !== "verified");
  console.log(`Unverified / Failed Products (${failed.length}/${products.length}):`);
  for (const f of failed) {
    console.log(`  - ${f.asin} | ${f.name} | status=${f.rec?.status || "unverified"} | error=${f.rec?.lastError || "none"}`);
  }
} else if (cmd === "config") {
  const iIdx = args.indexOf("--interval");
  const mIdx = args.indexOf("--max-age");
  if (iIdx !== -1) {
    const val = Number(args[iIdx + 1]);
    if (!Number.isFinite(val) || val < PRICING_POLICY.MIN_SYNC_INTERVAL_HOURS) {
      throw new Error(`Sync interval must be >= ${PRICING_POLICY.MIN_SYNC_INTERVAL_HOURS} hour(s).`);
    }
    state.config.syncIntervalHours = val;
  }
  if (mIdx !== -1) {
    const val = Number(args[mIdx + 1]);
    if (!Number.isFinite(val) || val < 1 || val > 24) {
      throw new Error("Max price age must be between 1 and 24 hours per Amazon display policy.");
    }
    state.config.maxPriceAgeHours = val;
  }
  savePricingState(state, DEFAULT_PRICING_STATE_PATH);
  console.log("Updated pricing sync configuration:", state.config);
} else if (cmd === "sync" || cmd === "refresh") {
  const force = cmd === "refresh" || args.includes("--force");
  const asinIdx = args.indexOf("--asin");
  const targetAsin = asinIdx !== -1 ? args[asinIdx + 1] : null;
  if (cmd === "refresh" && !targetAsin) {
    throw new Error("Usage: node scripts/pricing/admin.mjs refresh --asin <ASIN>");
  }
  const client = new PaapiClient();
  const { state: next, summary } = await syncProductPrices({
    products,
    state,
    client,
    targetAsin,
    force,
  });
  savePricingState(next, DEFAULT_PRICING_STATE_PATH);
  console.log("Sync finished:", JSON.stringify(summary));
  printStatus(next);
} else {
  console.log("Commands: status | sync [--force] | refresh --asin <ASIN> | failed | config --interval <h> --max-age <h>");
}
