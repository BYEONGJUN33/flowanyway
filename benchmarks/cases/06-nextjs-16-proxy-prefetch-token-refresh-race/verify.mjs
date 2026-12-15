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
  "FAIL: User session was unexpectedly revoked",
);
assert.equal(
  auth.refreshCalls,
  1,
  `FAIL: Expected 1 refresh call, got ${auth.refreshCalls}`,
);
assert.equal(
  responses[0].status,
  200,
  `FAIL: /dashboard returned status ${responses[0].status} instead of 200`,
);
assert.ok(
  responses[0].setCookies.refreshToken?.startsWith("rt_gen_"),
  "FAIL: Missing updated session token on /dashboard response",
);

console.log("PASS: Next.js 16 proxy coalesces/guards prefetches without revoking single-use refresh tokens.");
