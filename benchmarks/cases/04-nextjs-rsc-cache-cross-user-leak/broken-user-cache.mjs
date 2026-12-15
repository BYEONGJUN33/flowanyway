const globalCache = new Map();
let activeUserId = null;

async function fetchOrdersFromDb(userId) {
  await new Promise((r) => setTimeout(r, userId === "user_A" ? 25 : 5));
  return [{ owner: userId, secretOrderId: `ord_${userId}_private` }];
}

export async function getUserDashboardOrders(reqUserId) {
  activeUserId = reqUserId;
  await new Promise((r) => setTimeout(r, 10));

  const cacheKey = "orders";
  if (globalCache.has(cacheKey)) {
    return globalCache.get(cacheKey);
  }

  const rows = await fetchOrdersFromDb(activeUserId);
  globalCache.set(cacheKey, rows);
  return rows;
}

export function resetCacheForTest() {
  globalCache.clear();
  activeUserId = null;
}
