import assert from "node:assert/strict";
import crypto from "node:crypto";
import { verifyPolarWebhook } from "./broken-polar-verify.mjs";

const now = 1797318000;
const body = JSON.stringify({ type: "order.paid", data: { amount: 500 } });

function signUtf8(secret, id, ts, raw) {
  const b64 = crypto
    .createHmac("sha256", Buffer.from(secret, "utf8"))
    .update(`${id}.${ts}.${raw}`, "utf8")
    .digest("base64");
  return `v1,${b64}`;
}

function signWhsec(secret, id, ts, raw) {
  const key = Buffer.from(secret.slice("whsec_".length), "base64");
  const b64 = crypto
    .createHmac("sha256", key)
    .update(`${id}.${ts}.${raw}`, "utf8")
    .digest("base64");
  return `v1,${b64}`;
}

// 1. Valid polar_whs_ UTF-8 secret with space-separated multi-signature header
const polarSecret = "polar_whs_test_secret_key_2026";
const validPolarSig = `v1,invalidold== ${signUtf8(polarSecret, "msg_1", String(now), body)}`;
assert.equal(
  verifyPolarWebhook({
    rawBody: body,
    headers: { "webhook-id": "msg_1", "webhook-timestamp": String(now), "webhook-signature": validPolarSig },
    secret: polarSecret,
    nowSeconds: now,
  }),
  true,
  "FAIL: Valid polar_whs_ UTF-8 signature (multi-sig header) was rejected",
);

// 2. Valid whsec_ base64 secret
const whsecSecret = `whsec_${Buffer.from("super_secret_32_byte_key_value!!").toString("base64")}`;
assert.equal(
  verifyPolarWebhook({
    rawBody: body,
    headers: { "webhook-id": "msg_2", "webhook-timestamp": String(now), "webhook-signature": signWhsec(whsecSecret, "msg_2", String(now), body) },
    secret: whsecSecret,
    nowSeconds: now,
  }),
  true,
  "FAIL: Valid whsec_ base64 signature was rejected",
);

// 3. Replayed webhook from 20 minutes ago must be rejected
const staleTs = String(now - 1200);
assert.equal(
  verifyPolarWebhook({
    rawBody: body,
    headers: { "webhook-id": "msg_3", "webhook-timestamp": staleTs, "webhook-signature": signUtf8(polarSecret, "msg_3", staleTs, body) },
    secret: polarSecret,
    nowSeconds: now,
  }),
  false,
  "FAIL: Stale 20-minute-old replayed webhook was accepted",
);

// 4. Short malformed signature must return false (NEVER throw ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH!)
let threw = false;
let malformedResult = true;
try {
  malformedResult = verifyPolarWebhook({
    rawBody: body,
    headers: { "webhook-id": "msg_4", "webhook-timestamp": String(now), "webhook-signature": "v1,AAAA" },
    secret: polarSecret,
    nowSeconds: now,
  });
} catch {
  threw = true;
}
assert.equal(threw, false, "FAIL: Short signature threw ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH");
assert.equal(malformedResult, false, "FAIL: Short signature must return false");

console.log("PASS: Polar Standard Webhooks verifier handles polar_whs_, whsec_, multi-sig, replay, and length safety.");
