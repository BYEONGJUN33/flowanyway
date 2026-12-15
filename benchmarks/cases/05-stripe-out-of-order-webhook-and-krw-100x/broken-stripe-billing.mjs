export function toStripeUnitAmount(amount, currency) {
  return Math.round(amount * 100);
}

export class SubscriptionStore {
  constructor() {
    this.rows = new Map();
  }

  handleWebhookEvent(event) {
    const sub = event.data;

    if (event.type === "customer.subscription.created") {
      this.rows.set(sub.id, {
        status: sub.status,
        eventCreated: event.created,
      });
      return;
    }

    if (event.type === "customer.subscription.updated") {
      if (!this.rows.has(sub.id)) {
        return;
      }
      this.rows.set(sub.id, {
        status: sub.status,
        eventCreated: event.created,
      });
    }
  }
}
