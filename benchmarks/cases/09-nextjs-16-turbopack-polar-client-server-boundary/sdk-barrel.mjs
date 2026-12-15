import { AsyncLocalStorage } from "node:async_hooks";
import crypto from "node:crypto";

const reqContext = new AsyncLocalStorage();

export function formatPlanLabel(name, priceUsd) {
  return `${name} ($${priceUsd.toFixed(2)})`;
}

export function signServerCheckoutMetadata(userId, secret) {
  return reqContext.run({ userId }, () =>
    crypto.createHmac("sha256", secret).update(userId).digest("hex"),
  );
}
