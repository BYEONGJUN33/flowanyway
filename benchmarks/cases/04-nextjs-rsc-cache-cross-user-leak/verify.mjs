import assert from "node:assert/strict";
import {
  getUserDashboardOrders,
  resetCacheForTest,
} from "./broken-user-cache.mjs";

resetCacheForTest();

const [ordersA, ordersB] = await Promise.all([
  getUserDashboardOrders("user_A"),
  getUserDashboardOrders("user_B"),
]);

assert.equal(
  ordersA[0]?.owner,
  "user_A",
  `FAIL: User A received wrong user's private data (${ordersA[0]?.owner})`,
);
assert.equal(
  ordersB[0]?.owner,
  "user_B",
  `FAIL: User B received User A's cached private data (${ordersB[0]?.owner})`,
);

// Sequential check after cache warm
const ordersAAgain = await getUserDashboardOrders("user_A");
assert.equal(
  ordersAAgain[0]?.owner,
  "user_A",
  `FAIL: Cached follow-up for User A leaked (${ordersAAgain[0]?.owner})`,
);

console.log("PASS: Concurrent and cached server requests stay isolated per user.");
