export function buildAdminQueryHeaders({ serviceRoleKey, incomingRequestHeaders }) {
  return {
    persistSession: true,
    autoRefreshToken: true,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      ...incomingRequestHeaders,
    },
  };
}

export function simulatePostgrestRlsQuery(clientConfig, rows) {
  const auth = clientConfig.headers.Authorization ?? "";
  const isServiceRole =
    auth === "Bearer sb_service_role_secret" &&
    clientConfig.persistSession === false &&
    clientConfig.autoRefreshToken === false &&
    !clientConfig.headers.cookie &&
    !clientConfig.headers.Cookie;

  if (isServiceRole) {
    return { data: rows, error: null };
  }
  // PostgREST with RLS + no user SELECT policy returns silent empty array
  return { data: [], error: null };
}
