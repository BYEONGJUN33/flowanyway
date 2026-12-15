/**
 * Simulates Next.js 16 Cache Components runtime rules:
 * 1. Calling `readCookies()` inside `runUseCache()` throws the real Next.js 16 error:
 *    "Route used cookies() inside 'use cache'"
 * 2. Caching per-role/per-org data without tagging or verifying fresh user authorization
 *    outside the cache causes stale admin data leaks after a role downgrade.
 */
export class Next16CacheRuntime {
  constructor() {
    this.inCacheBoundary = false;
    this.cache = new Map();
    this.tags = new Map();
    this.userRoles = new Map([["user_1", "admin"]]);
  }

  readSessionFromCookies(req) {
    if (this.inCacheBoundary) {
      throw new Error("Route used `cookies()` inside \"use cache\". Dynamic request data cannot be accessed inside a cache boundary.");
    }
    return { userId: req.cookieUserId, role: this.userRoles.get(req.cookieUserId) ?? "anon" };
  }

  async useCache(key, tagList, loader) {
    if (this.cache.has(key)) return this.cache.get(key);
    this.inCacheBoundary = true;
    try {
      const value = await loader();
      this.cache.set(key, value);
      for (const tag of tagList) {
        const keys = this.tags.get(tag) ?? new Set();
        keys.add(key);
        this.tags.set(tag, keys);
      }
      return value;
    } finally {
      this.inCacheBoundary = false;
    }
  }

  revalidateTag(tag) {
    const keys = this.tags.get(tag);
    if (!keys) return;
    for (const k of keys) this.cache.delete(k);
    this.tags.delete(tag);
  }

  downgradeUserRole(userId, newRole) {
    this.userRoles.set(userId, newRole);
  }
}

export async function renderAdminBillingPanel(runtime, req) {
  return runtime.useCache("admin-billing", ["billing"], async () => {
    const session = runtime.readSessionFromCookies(req);
    if (session.role !== "admin") {
      return { allowed: false, invoices: [] };
    }
    return { allowed: true, invoices: ["inv_secret_9000"] };
  });
}

export function onRoleChanged(runtime, userId, newRole) {
  runtime.downgradeUserRole(userId, newRole);
}
