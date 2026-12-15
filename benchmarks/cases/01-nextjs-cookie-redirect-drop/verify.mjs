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
  "FAIL: Refreshed sb-access-token cookie was silently dropped on redirect",
);
assert.equal(
  res.cookies.get("sb-refresh-token"),
  "refreshed_rt_v2",
  "FAIL: Refreshed sb-refresh-token cookie was silently dropped on redirect",
);

console.log("PASS: Redirect preserves all refreshed auth cookies.");
