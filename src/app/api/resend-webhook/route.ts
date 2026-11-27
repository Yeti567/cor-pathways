import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  parseResendEvent,
  shouldReplaceStatus,
  statusForResendEvent,
  verifyResendSignature,
} from "@/lib/resend-webhook";
import type { InviteDeliveryStatus } from "@/types/database";

export const dynamic = "force-dynamic";

/**
 * Receives Resend delivery events and records what happened to a worker's
 * invitation email (delivered, bounced, marked as spam). See src/lib/resend-webhook.ts.
 *
 * Set up in the Resend dashboard: Webhooks > Add endpoint, pointed at
 * <app url>/api/resend-webhook, events email.sent / delivered / delivery_delayed /
 * bounced / complained / failed. Its signing secret goes in RESEND_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();

  if (!secret) {
    return NextResponse.json({ error: "RESEND_WEBHOOK_SECRET is not configured." }, { status: 500 });
  }

  const rawBody = await request.text();
  const verified = verifyResendSignature({
    secret,
    rawBody,
    headers: {
      id: request.headers.get("svix-id"),
      timestamp: request.headers.get("svix-timestamp"),
      signature: request.headers.get("svix-signature"),
    },
  });

  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 401 });
  }

  let raw: unknown;

  try {
    raw = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Body is not JSON." }, { status: 400 });
  }

  const event = parseResendEvent(raw);
  const status = event ? statusForResendEvent(event.type) : null;

  // Not an event we track (opens, clicks, contacts). Acknowledge so Resend stops.
  if (!event || !status) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const adminSupabase = createSupabaseAdminClient();

  if (!adminSupabase) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured." }, { status: 500 });
  }

  const { data: worker, error } = await adminSupabase
    .from("users")
    .select("id, tenant_id, invite_delivery_status")
    .eq("invite_email_id", event.emailId)
    .maybeSingle<{ id: string; tenant_id: string; invite_delivery_status: InviteDeliveryStatus | null }>();

  if (error) {
    // A 500 makes Resend retry, which is what we want for a database hiccup.
    return NextResponse.json({ error: "Lookup failed." }, { status: 500 });
  }

  // Mail from another app on the same Resend account, or an invitation that has
  // since been replaced by a newer send. Nothing to record.
  if (!worker) {
    return NextResponse.json({ ok: true, matched: false });
  }

  if (!shouldReplaceStatus(worker.invite_delivery_status, status)) {
    return NextResponse.json({ ok: true, kept: worker.invite_delivery_status });
  }

  const { error: updateError } = await adminSupabase
    .from("users")
    .update({
      invite_delivery_status: status,
      invite_delivery_detail: event.detail,
      invite_delivery_status_at: new Date().toISOString(),
    })
    .eq("id", worker.id)
    .eq("tenant_id", worker.tenant_id)
    // Guard against a resend landing between the lookup and this write.
    .eq("invite_email_id", event.emailId);

  if (updateError) {
    return NextResponse.json({ error: "Update failed." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, status });
}
