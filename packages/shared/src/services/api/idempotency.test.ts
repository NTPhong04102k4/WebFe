import { describe, expect, it } from "vitest";

import { actionSignature, hasServerResponse, idempotencyKeyFor, settleIdempotency } from "./idempotency";

describe("QĐ-05 C1 idempotency keys", () => {
  it("reuses the key for the same pending action", () => {
    const sig = actionSignature("/workshop/work-orders/1/services", { serviceID: 7, notes: "a" });
    expect(idempotencyKeyFor(sig)).toBe(idempotencyKeyFor(sig));
  });

  it("ignores field order when building the signature", () => {
    expect(actionSignature("/x", { a: 1, b: 2 })).toBe(actionSignature("/x", { b: 2, a: 1 }));
  });

  it("gives a different action a different key", () => {
    const a = idempotencyKeyFor(actionSignature("/x", { n: 1 }));
    const b = idempotencyKeyFor(actionSignature("/x", { n: 2 }));
    expect(a).not.toBe(b);
  });

  it("starts a new key once the server has answered", () => {
    const sig = actionSignature("/y", { n: 1 });
    const first = idempotencyKeyFor(sig);
    settleIdempotency(sig);
    expect(idempotencyKeyFor(sig)).not.toBe(first);
  });

  it("treats a network error as no server response", () => {
    expect(hasServerResponse({ message: "Network Error" })).toBe(false);
  });

  it("treats an HTTP error as a server response", () => {
    expect(hasServerResponse({ response: { status: 422 } })).toBe(true);
  });
});
