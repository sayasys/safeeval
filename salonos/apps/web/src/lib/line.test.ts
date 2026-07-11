import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyLineSignature } from "./line";

const SECRET = "test-channel-secret";
const sign = (body: string, secret = SECRET) =>
  createHmac("sha256", secret).update(body).digest("base64");

describe("verifyLineSignature", () => {
  it("accepts a correctly signed body", () => {
    const body = JSON.stringify({ events: [{ type: "message" }] });
    expect(verifyLineSignature(SECRET, body, sign(body))).toBe(true);
  });

  it("accepts Thai payloads byte-for-byte", () => {
    const body = JSON.stringify({ events: [{ message: { text: "จองทำเล็บพรุ่งนี้บ่ายสอง" } }] });
    expect(verifyLineSignature(SECRET, body, sign(body))).toBe(true);
  });

  it("rejects a tampered body", () => {
    const body = '{"events":[]}';
    expect(verifyLineSignature(SECRET, body + " ", sign(body))).toBe(false);
  });

  it("rejects a signature from the wrong secret", () => {
    const body = '{"events":[]}';
    expect(verifyLineSignature(SECRET, body, sign(body, "other-secret"))).toBe(false);
  });

  it("rejects garbage signatures without throwing", () => {
    expect(verifyLineSignature(SECRET, "{}", "not-base64!!")).toBe(false);
    expect(verifyLineSignature(SECRET, "{}", "")).toBe(false);
  });
});
