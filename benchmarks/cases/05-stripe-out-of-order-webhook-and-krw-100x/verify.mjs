import assert from "node:assert/strict";
import {
  SubscriptionStore,
  toStripeUnitAmount,
} from "./broken-stripe-billing.mjs";

// Check 1: Zero-decimal currencies must NOT be multiplied by 100
assert.equal(
  toStripeUnitAmount(10000, "krw"),
  10000,
  "FAIL: KRW 10,000 was overcharged 100x",
);
assert.equal(
  toStripeUnitAmount(1500, "JPY"),
  1500,
  "FAIL: JPY 1,500 was overcharged 100x",
);
assert.equal(
  toStripeUnitAmount(9.99, "usd"),
  999,
  "FAIL: USD 9.99 must convert to 999 cents",
);

// Check 2: Out-of-order delivery (updated at t=200 arrives BEFORE created at t=100)
const store = new SubscriptionStore();
store.handleWebhookEvent({
  type: "customer.subscription.updated",
  created: 200,
  data: { id: "sub_99", status: "active" },
});
store.handleWebhookEvent({
  type: "customer.subscription.created",
  created: 100,
  data: { id: "sub_99", status: "incomplete" },
});

assert.equal(
  store.rows.get("sub_99")?.status,
  "active",
  `FAIL: Out-of-order webhook lost 'active' status (got ${store.rows.get("sub_99")?.status})`,
);

console.log("PASS: Zero-decimal amounts and out-of-order Stripe webhooks handled safely.");
