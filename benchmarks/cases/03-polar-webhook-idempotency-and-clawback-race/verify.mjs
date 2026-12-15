import assert from "node:assert/strict";
import {
  MockLedgerDb,
  processPolarWebhookEvent,
} from "./broken-webhook-ledger.mjs";

const db = new MockLedgerDb(0);

// 1. Fire two identical order.paid webhooks concurrently
await Promise.all([
  processPolarWebhookEvent(db, {
    webhook_id: "wh_evt_100",
    type: "order.paid",
    amount_usd: 5.0,
  }),
  processPolarWebhookEvent(db, {
    webhook_id: "wh_evt_100",
    type: "order.paid",
    amount_usd: 5.0,
  }),
]);

assert.equal(
  db.balance,
  5.0,
  `FAIL: Concurrent duplicate order.paid double-credited balance (got ${db.balance}, expected 5.0)`,
);

// Simulate user spending $3.00 of the $5.00 credit (remaining: $2.00)
db.balance = 2.0;

// 2. Fire duplicate order.refunded ($5.00) concurrently after partial spend
await Promise.all([
  processPolarWebhookEvent(db, {
    webhook_id: "wh_evt_101",
    type: "order.refunded",
    amount_usd: 5.0,
  }),
  processPolarWebhookEvent(db, {
    webhook_id: "wh_evt_101",
    type: "order.refunded",
    amount_usd: 5.0,
  }),
]);

assert.equal(
  db.balance,
  0,
  `FAIL: Refund clawback after partial spend must clamp to 0 (got ${db.balance})`,
);

console.log("PASS: Concurrent order.paid and order.refunded are atomic and idempotent.");
