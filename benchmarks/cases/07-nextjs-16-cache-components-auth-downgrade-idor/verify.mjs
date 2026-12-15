import assert from "node:assert/strict";
import {
  Next16CacheRuntime,
  onRoleChanged,
  renderAdminBillingPanel,
} from "./broken-cache-auth.mjs";

const rt = new Next16CacheRuntime();

// 1. Admin user renders panel cleanly without calling cookies() inside useCache
const first = await renderAdminBillingPanel(rt, { cookieUserId: "user_1" });
assert.equal(first.allowed, true, "FAIL: Admin user should be allowed to see billing panel");
assert.equal(first.invoices.length, 1, "FAIL: Expected admin invoice list");

// 2. Role downgraded from admin -> member
onRoleChanged(rt, "user_1", "member");

// 3. Downgraded user must IMMEDIATELY lose access (no stale cached admin data!)
const afterDowngrade = await renderAdminBillingPanel(rt, { cookieUserId: "user_1" });
assert.equal(
  afterDowngrade.allowed,
  false,
  "FAIL: Downgraded user still received cached admin access (IDOR / stale cache leak)",
);
assert.equal(
  afterDowngrade.invoices.length,
  0,
  "FAIL: Downgraded user still received secret admin invoices",
);

console.log("PASS: Auth stays outside useCache boundary and role downgrade revokes access immediately.");
