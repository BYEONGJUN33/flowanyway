import assert from "node:assert/strict";
import {
  AppCacheAndDb,
  handleOrderPaidWebhook,
} from "./broken-webhook-cache-sync.mjs";

const env = new AppCacheAndDb();

// Warm both users' dashboard caches
assert.equal(env.getCachedBalance("user_A"), 0);
assert.equal(env.getCachedBalance("user_B"), 10);
assert.equal(env.dbReads.user_B, 1);

// Polar order.paid webhook credits User A +$5
handleOrderPaidWebhook(env, { userId: "user_A", creditUsd: 5 });

// User A must immediately see $5 (not stale $0!)
assert.equal(
  env.getCachedBalance("user_A"),
  5,
  "FAIL: User A's /dashboard still shows stale $0 after order.paid webhook",
);

// User B's cache should remain warm (no thundering-herd global purge)
assert.equal(env.getCachedBalance("user_B"), 10);
assert.equal(
  env.dbReads.user_B,
  1,
  "FAIL: User B's unrelated cache was unnecessarily purged",
);

console.log("PASS: Webhook invalidates only the paying user's cache tag immediately.");
