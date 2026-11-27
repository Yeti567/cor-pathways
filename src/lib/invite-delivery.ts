import type { InviteDeliveryStatus } from "@/types/database";

// What the admin screens say about a worker's latest invitation, beyond
// "Invited, waiting". The wording tells the office what to do next.

type DeliveryCopy = { label: string; hint: string; tone: "good" | "warn" | "bad" | "neutral" };

const DELIVERY_COPY: Record<InviteDeliveryStatus, DeliveryCopy> = {
  sent: {
    label: "Emailed",
    hint: "Resend accepted the email. No delivery report yet.",
    tone: "neutral",
  },
  link_copied: {
    label: "Link copied for texting",
    hint: "A sign-in link was copied to send by text. Any emailed link is now dead.",
    tone: "neutral",
  },
  delivery_delayed: {
    label: "Email delayed",
    hint: "Their mail server is holding the email. It may still arrive; copying a link to text is quicker.",
    tone: "warn",
  },
  delivered: {
    label: "Email delivered",
    hint: "It reached their mailbox. If they cannot find it, it is in Junk or quarantine: copy the link and text it.",
    tone: "good",
  },
  bounced: {
    label: "Email bounced",
    hint: "The address rejected it. Check the email address on their profile, or copy the link and text it.",
    tone: "bad",
  },
  failed: {
    label: "Email failed",
    hint: "Resend could not send it. Copy the link and text it.",
    tone: "bad",
  },
  complained: {
    label: "Marked as spam",
    hint: "They or their mail filter reported it as spam. Further emails will likely be blocked: text the link instead.",
    tone: "bad",
  },
};

const TONE_STYLES: Record<DeliveryCopy["tone"], string> = {
  good: "bg-emerald-50 text-emerald-700",
  warn: "bg-amber-50 text-amber-700",
  bad: "bg-red-50 text-[var(--danger)]",
  neutral: "bg-[var(--surface-muted)] text-[var(--ink-muted)]",
};

export function describeInviteDelivery(status: InviteDeliveryStatus | null | undefined) {
  if (!status) {
    return null;
  }

  const copy = DELIVERY_COPY[status];
  return copy ? { ...copy, className: TONE_STYLES[copy.tone] } : null;
}
