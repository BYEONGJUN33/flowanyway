import assert from "node:assert/strict";
import {
  SingleUseAuthServer,
  createNext16Proxy,
} from "./broken-proxy-refresh.mjs";

const auth = new SingleUseAuthServer();
const proxy = createNext16Proxy(auth);

// Next.js 16 fires 1 page navigation + 3 concurrent <Link> RSC prefetch requests
// carrying the exact same expired access token + single-use refresh token.
const requests = [
  { url: "/dashboard", headers: {}, accessTokenExpired: true, cookies: { refreshToken: "rt_gen_1" } },
  { url: "/fixes", headers: { rsc: "1", "next-router-prefetch": "1" }, accessTokenExpired: true, cookies: { refreshToken: "rt_gen_1" } },
  { url: "/pricing", headers: { rsc: "1", "next-router-prefetch": "1" }, accessTokenExpired: true, cookies: { refreshToken: "rt_gen_1" } },
  { url: "/docs", headers: { rsc: "1", purpose: "prefetch" }, accessTokenExpired: true, cookies: { refreshToken: "rt_gen_1" } },
];

const responses = await Promise.all(requests.map((req) => proxy(req)));

assert.equal(
  auth.sessionRevoked,
  false,
  "FAIL: Concurrent prefetch refreshes triggered refresh-token reuse detection and revoked the user session",
);
assert.equal(
  auth.refreshCalls,
  1,
  `FAIL: Expected exactly 1 auth refresh call across concurrent burst, got ${auth.refreshCalls}`,
);
assert.equal(
  responses[0].status,
  200,
  `FAIL: Main navigation was redirected to login (status ${responses[0].status})`,
);
assert.ok(
  responses[0].setCookies.refreshToken?.startsWith("rt_gen_"),
  "FAIL: Main navigation response must carry the rotated refresh token cookie",
);

console.log("PASS: Next.js 16 proxy coalesces/guards prefetches without revoking single-use refresh tokens.");
