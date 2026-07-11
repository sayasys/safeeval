import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * LINE Messaging API webhook signature check: HMAC-SHA256 of the raw request
 * body keyed by the channel secret, base64-encoded, delivered in the
 * `x-line-signature` header. Must run on the raw body — any re-serialization
 * changes the bytes and breaks verification.
 */
export function verifyLineSignature(
  channelSecret: string,
  rawBody: string,
  signature: string
): boolean {
  const expected = createHmac("sha256", channelSecret).update(rawBody).digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature, "base64");
  } catch {
    return false;
  }
  return given.length === expected.length && timingSafeEqual(given, expected);
}
