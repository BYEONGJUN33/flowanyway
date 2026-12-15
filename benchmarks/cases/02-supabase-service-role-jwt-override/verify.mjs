import assert from "node:assert/strict";
import {
  buildAdminQueryHeaders,
  simulatePostgrestRlsQuery,
} from "./broken-admin-client.mjs";

const secretRows = [{ id: "sol_1", diff: "+ const fixed = true;" }];

const cfg = buildAdminQueryHeaders({
  serviceRoleKey: "sb_service_role_secret",
  incomingRequestHeaders: {
    Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.user_jwt.sig",
    Cookie: "sb-access-token=eyJhbGciOiJIUzI1NiJ9.user_jwt.sig",
    "x-request-id": "req_123",
  },
});

const result = simulatePostgrestRlsQuery(cfg, secretRows);

assert.equal(
  result.data.length,
  1,
  "FAIL: Admin query returned empty array [] (expected 1 row)",
);
assert.equal(cfg.persistSession, false, "FAIL: Expected server admin session config to pass");
assert.equal(cfg.autoRefreshToken, false, "FAIL: Expected server admin refresh config to pass");
assert.equal(
  cfg.headers["x-request-id"],
  "req_123",
  "FAIL: Missing x-request-id header",
);

console.log("PASS: service_role admin client ignores user JWT/cookie overrides.");
