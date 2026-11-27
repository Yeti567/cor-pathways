import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  WEBHOOK_TOLERANCE_SECONDS,
  parseResendEvent,
  shouldReplaceStatus,
  statusForResendEvent,
  verifyResendSignature,
} from "@/lib/resend-webhook";

const KEY = Buffer.from("test-signing-key-0123456789");
const SECRET = `whsec_${KEY.toString("base64")}`;
const NOW = 1_800_000_000;

function sign(id: string, timestamp: string, body: string, key: Buffer = KEY) {
  return `v1,${createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64")}`;
}

describe("verifyResendSignature", () => {
  const body = JSON.stringify({ type: "email.delivered", data: { email_id: "e1" } });
  const headers = { id: "msg_1", timestamp: String(NOW), signature: sign("msg_1", String(NOW), body) };

  it("accepts a correctly signed request", () => {
    expect(verifyResendSignature({ secret: SECRET, headers, rawBody: body, nowSeconds: NOW })).toEqual({ ok: true });
  });

  it("accepts when any one of several signatures matches (key rotation)", () => {
    const rotated = { ...headers, signature: `v1,bm90LWl0 ${headers.signature}` };
    expect(verifyResendSignature({ secret: SECRET, headers: rotated, rawBody: body, nowSeconds: NOW }).ok).toBe(true);
  });

  it("rejects a tampered body", () => {
    const result = verifyResendSignature({ secret: SECRET, headers, rawBody: `${body} `, nowSeconds: NOW });
    expect(result.ok).toBe(false);
  });

  it("rejects a request signed with a different key", () => {
    const forged = { ...headers, signature: sign("msg_1", String(NOW), body, Buffer.from("someone-else")) };
    expect(verifyResendSignature({ secret: SECRET, headers: forged, rawBody: body, nowSeconds: NOW }).ok).toBe(false);
  });

  it("rejects a replay outside the time window", () => {
    const late = NOW + WEBHOOK_TOLERANCE_SECONDS + 1;
    expect(verifyResendSignature({ secret: SECRET, headers, rawBody: body, nowSeconds: late }).ok).toBe(false);
  });

  it("rejects missing headers", () => {
    const result = verifyResendSignature({
      secret: SECRET,
      headers: { id: null, timestamp: String(NOW), signature: headers.signature },
      rawBody: body,
      nowSeconds: NOW,
    });
    expect(result.ok).toBe(false);
  });
});

describe("statusForResendEvent", () => {
  it("maps delivery events and ignores opens and clicks", () => {
    expect(statusForResendEvent("email.delivered")).toBe("delivered");
    expect(statusForResendEvent("email.bounced")).toBe("bounced");
    expect(statusForResendEvent("email.complained")).toBe("complained");
    // Scanners open and click everything, so these prove nothing.
    expect(statusForResendEvent("email.opened")).toBeNull();
    expect(statusForResendEvent("email.clicked")).toBeNull();
  });
});

describe("shouldReplaceStatus", () => {
  it("does not let a late 'delayed' or 'sent' overwrite 'delivered'", () => {
    expect(shouldReplaceStatus("delivered", "delivery_delayed")).toBe(false);
    expect(shouldReplaceStatus("delivered", "sent")).toBe(false);
  });

  it("lets a bounce or spam complaint replace 'delivered'", () => {
    expect(shouldReplaceStatus("delivered", "bounced")).toBe(true);
    expect(shouldReplaceStatus("delivered", "complained")).toBe(true);
  });

  it("moves forward from sent", () => {
    expect(shouldReplaceStatus("sent", "delivered")).toBe(true);
    expect(shouldReplaceStatus(null, "sent")).toBe(true);
  });
});

describe("parseResendEvent", () => {
  it("pulls the email id and bounce reason", () => {
    expect(
      parseResendEvent({
        type: "email.bounced",
        data: { email_id: "e1", bounce: { message: "Mailbox does not exist" } },
      }),
    ).toEqual({ type: "email.bounced", emailId: "e1", detail: "Mailbox does not exist" });
  });

  it("returns null for events without an email id", () => {
    expect(parseResendEvent({ type: "contact.created", data: { id: "c1" } })).toBeNull();
    expect(parseResendEvent(null)).toBeNull();
  });
});
