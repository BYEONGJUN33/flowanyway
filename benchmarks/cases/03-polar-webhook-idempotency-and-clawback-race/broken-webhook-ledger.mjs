/**
 * Simulates an async DB ledger with real await points where two concurrent
 * webhook deliveries interleave between SELECT and INSERT.
 */
export class MockLedgerDb {
  constructor(initialBalance = 0) {
    this.balance = initialBalance;
    this.processedEvents = new Set();
  }

  async hasProcessed(webhookId) {
    await Promise.resolve();
    return this.processedEvents.has(webhookId);
  }

  async markProcessed(webhookId) {
    await Promise.resolve();
    this.processedEvents.add(webhookId);
  }

  /** Atomic UNIQUE-key claim equivalent to INSERT ... ON CONFLICT DO NOTHING */
  claimEventAtomic(webhookId) {
    if (this.processedEvents.has(webhookId)) return false;
    this.processedEvents.add(webhookId);
    return true;
  }

  async readBalance() {
    await Promise.resolve();
    return this.balance;
  }

  async writeBalance(next) {
    await Promise.resolve();
    if (next < 0) {
      throw new Error('CHECK_VIOLATION: new row violates check constraint "credit_balance_usd >= 0"');
    }
    this.balance = Number(next.toFixed(4));
  }
}

export async function processPolarWebhookEvent(db, event) {
  if (await db.hasProcessed(event.webhook_id)) {
    return { duplicate: true, balance: db.balance };
  }

  const current = await db.readBalance();
  const delta = event.type === "order.refunded" ? -event.amount_usd : event.amount_usd;

  await db.writeBalance(current + delta);
  await db.markProcessed(event.webhook_id);

  return { duplicate: false, balance: db.balance };
}
