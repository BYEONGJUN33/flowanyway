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
  "FAIL: service_role client was silently downgraded by user JWT/Cookie headers and returned []",
);
assert.equal(cfg.persistSession, false, "FAIL: server admin client must disable persistSession");
assert.equal(cfg.autoRefreshToken, false, "FAIL: server admin client must disable autoRefreshToken");
assert.equal(
  cfg.headers["x-request-id"],
  "req_123",
  "FAIL: non-auth tracing headers should still be preserved",
);

console.log("PASS: service_role admin client ignores user JWT/cookie overrides.");
