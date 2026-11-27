// Delivery events from Resend, turned into an invitation status a worker manager
// can act on.
//
// Resend signs its webhooks with Svix: three headers (svix-id, svix-timestamp,
// svix-signature) and an HMAC-SHA256 over `${id}.${timestamp}.${rawBody}`, keyed
// with the endpoint's signing secret (whsec_..., base64 after the prefix). The
// check is done here by hand rather than pulling in the svix package for one HMAC.
//
// ONE RESEND ACCOUNT CAN SERVE SEVERAL APPS. Every endpoint on the account gets
// every event, so most events reaching this app are for some other app's mail and
// match no worker. That is normal and answered 200, or Resend would keep retrying
// mail that was never ours.

import { createHmac, timingSafeEqual } from "node:crypto";
import type { InviteDeliveryStatus } from "@/types/database";

// Resend retries for days; a replayed request older than this is refused.
export const WEBHOOK_TOLERANCE_SECONDS = 5 * 60;

export type SvixHeaders = {
  id: string | null;
  timestamp: string | null;
  signature: string | null;
};

export type VerifyResult = { ok: true } | { ok: false; error: string };

export function verifyResendSignature(input: {
  secret: string;
  headers: SvixHeaders;
  rawBody: string;
  nowSeconds?: number;
}): VerifyResult {
  const { id, timestamp, signature } = input.headers;

  if (!id || !timestamp || !signature) {
    return { ok: false, error: "Missing signature headers." };
  }

  const sentAt = Number(timestamp);
  const now = input.nowSeconds ?? Math.floor(Date.now() / 1000);

  if (!Number.isFinite(sentAt) || Math.abs(now - sentAt) > WEBHOOK_TOLERANCE_SECONDS) {
    return { ok: false, error: "Signature timestamp is outside the allowed window." };
  }

  const secret = input.secret.trim();
  const key = Buffer.from(secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret, "base64");

  if (key.length === 0) {
    return { ok: false, error: "Webhook secret is not a valid signing secret." };
  }

  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${input.rawBody}`).digest();

  // The header can carry several space-separated signatures (key rotation); any
  // one matching is enough.
  for (const part of signature.split(" ")) {
    const [version, value] = part.split(",", 2);

    if (version !== "v1" || !value) {
      continue;
    }

    const given = Buffer.from(value, "base64");

    if (given.length === expected.length && timingSafeEqual(given, expected)) {
      return { ok: true };
    }
  }

  return { ok: false, error: "Signature does not match." };
}

const EVENT_STATUS: Record<string, InviteDeliveryStatus> = {
  "email.sent": "sent",
  "email.delivery_delayed": "delivery_delayed",
  "email.delivered": "delivered",
  "email.bounced": "bounced",
  "email.failed": "failed",
  "email.complained": "complained",
};

// Opens and clicks are deliberately ignored: mail scanners open and click
// everything, so they say nothing about whether the worker saw it.
export function statusForResendEvent(type: string): InviteDeliveryStatus | null {
  return EVENT_STATUS[type] ?? null;
}

// Events can arrive out of order (a retried "delivery_delayed" after "delivered"),
// so a status only replaces one of lower or equal rank. A late bounce still beats
// "delivered", because a bounce is the more useful thing to know.
const STATUS_RANK: Record<InviteDeliveryStatus, number> = {
  sent: 0,
  link_copied: 0,
  delivery_delayed: 1,
  delivered: 2,
  bounced: 3,
  failed: 3,
  complained: 4,
};

export function shouldReplaceStatus(current: InviteDeliveryStatus | null, next: InviteDeliveryStatus): boolean {
  if (!current) {
    return true;
  }

  return STATUS_RANK[next] >= STATUS_RANK[current];
}

export type ResendEvent = {
  type: string;
  emailId: string;
  detail: string | null;
};

export function parseResendEvent(raw: unknown): ResendEvent | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const record = raw as { type?: unknown; data?: unknown };
  const data = (record.data && typeof record.data === "object" ? record.data : {}) as {
    email_id?: unknown;
    bounce?: { message?: unknown } | null;
    failed?: { reason?: unknown } | null;
  };

  if (typeof record.type !== "string" || typeof data.email_id !== "string" || !data.email_id) {
    return null;
  }

  const detail =
    typeof data.bounce?.message === "string"
      ? data.bounce.message
      : typeof data.failed?.reason === "string"
        ? data.failed.reason
        : null;

  return { type: record.type, emailId: data.email_id, detail: detail ? detail.slice(0, 500) : null };
}
