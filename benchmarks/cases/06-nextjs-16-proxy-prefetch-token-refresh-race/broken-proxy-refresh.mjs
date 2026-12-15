/**
 * Simulates Supabase Auth's strict single-use refresh token rotation:
 * If two concurrent requests submit the SAME refresh token, the second one
 * triggers reuse detection and revokes the entire user session family.
 */
export class SingleUseAuthServer {
  constructor() {
    this.activeRefreshToken = "rt_gen_1";
    this.usedTokens = new Set();
    this.sessionRevoked = false;
    this.refreshCalls = 0;
  }

  async refreshSession(refreshToken) {
    this.refreshCalls++;
    await new Promise((r) => setTimeout(r, 15));

    if (this.sessionRevoked || this.usedTokens.has(refreshToken) || refreshToken !== this.activeRefreshToken) {
      this.sessionRevoked = true;
      return { ok: false, error: "refresh_token_already_used_session_revoked" };
    }

    this.usedTokens.add(refreshToken);
    this.activeRefreshToken = `rt_gen_${this.refreshCalls + 1}`;
    return {
      ok: true,
      accessToken: `at_${this.refreshCalls + 1}`,
      refreshToken: this.activeRefreshToken,
    };
  }
}

export function createNext16Proxy(authServer) {
  return async function proxy(req) {
    if (req.accessTokenExpired) {
      const refreshed = await authServer.refreshSession(req.cookies.refreshToken);
      if (!refreshed.ok) {
        return { status: 307, location: "/login", setCookies: {} };
      }
      return {
        status: 200,
        location: null,
        setCookies: {
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
        },
      };
    }

    return { status: 200, location: null, setCookies: {} };
  };
}
