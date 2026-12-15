export class AppCacheAndDb {
  constructor() {
    this.balances = new Map([
      ["user_A", 0],
      ["user_B", 10],
    ]);
    this.cache = new Map();
    this.tagIndex = new Map();
    this.dbReads = { user_A: 0, user_B: 0 };
  }

  getCachedBalance(userId) {
    const key = `balance:${userId}`;
    if (this.cache.has(key)) return this.cache.get(key);

    this.dbReads[userId] = (this.dbReads[userId] ?? 0) + 1;
    const val = this.balances.get(userId) ?? 0;
    this.cache.set(key, val);

    // Tagged per user
    const tag = `user-balance:${userId}`;
    const set = this.tagIndex.get(tag) ?? new Set();
    set.add(key);
    this.tagIndex.set(tag, set);
    return val;
  }

  revalidateTag(tag) {
    const keys = this.tagIndex.get(tag);
    if (!keys) return;
    for (const k of keys) this.cache.delete(k);
    this.tagIndex.delete(tag);
  }
}

export function handleOrderPaidWebhook(env, { userId, creditUsd }) {
  const prev = env.balances.get(userId) ?? 0;
  env.balances.set(userId, prev + creditUsd);

  env.revalidateTag("global-balances");
}
