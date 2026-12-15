import assert from "node:assert/strict";
import { runAuthMiddleware } from "./broken-middleware.mjs";

const res = runAuthMiddleware({
  hasRefreshedTokens: true,
  needsOnboarding: true,
});

assert.equal(res.status, 307, "Expected 307 redirect to /onboarding");
assert.equal(res.location, "/onboarding", "Expected Location: /onboarding");
assert.equal(
  res.cookies.get("sb-access-token"),
  "refreshed_jwt_token_v2",
  "FAIL: User session token missing after /onboarding redirect (got undefined)",
);
assert.equal(
  res.cookies.get("sb-refresh-token"),
  "refreshed_rt_v2",
  "FAIL: User refresh token missing after /onboarding redirect (got undefined)",
);

console.log("PASS: Redirect preserves all refreshed auth cookies.");
