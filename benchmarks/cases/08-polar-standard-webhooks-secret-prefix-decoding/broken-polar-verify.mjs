import crypto from "node:crypto";

export function verifyPolarWebhook({ rawBody, headers, secret, nowSeconds }) {
  const id = headers["webhook-id"] ?? "";
  const ts = headers["webhook-timestamp"] ?? "";
  const sigHeader = headers["webhook-signature"] ?? "";
  if (!id || !ts || !sigHeader || !secret) return false;

  const key = Buffer.from(secret.replace(/^polar_whs_|^whsec_/, ""), "base64");

  const expected = crypto
    .createHmac("sha256", key)
    .update(`${id}.${ts}.${rawBody}`, "utf8")
    .digest();

  const [, sigB64] = sigHeader.split(",", 2);
  if (!sigB64) return false;
  const candidate = Buffer.from(sigB64, "base64");

  return crypto.timingSafeEqual(candidate, expected);
}
