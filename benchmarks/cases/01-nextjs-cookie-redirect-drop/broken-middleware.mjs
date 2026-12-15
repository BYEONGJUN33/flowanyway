export function runAuthMiddleware({ hasRefreshedTokens, needsOnboarding }) {
  const nextCookies = new Map();

  if (hasRefreshedTokens) {
    nextCookies.set("sb-access-token", "refreshed_jwt_token_v2");
    nextCookies.set("sb-refresh-token", "refreshed_rt_v2");
  }

  if (needsOnboarding) {
    return {
      status: 307,
      location: "/onboarding",
      cookies: new Map(),
    };
  }

  return {
    status: 200,
    location: null,
    cookies: nextCookies,
  };
}
