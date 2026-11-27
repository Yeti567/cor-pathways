-- What happened to a worker's invitation after it left the app.
--
-- WHAT WAS WRONG:
--
-- "Invited, waiting" was the only thing the admin screen could say about a sent
-- invitation, and it said it for every outcome: delivered and ignored, sitting in
-- Junk, quarantined by a company mail filter, bounced off a mistyped address. The
-- office heard "I never got it" and had nothing to check it against.
--
-- THE RULE NOW:
--
-- Each send stores Resend's id for the message. Resend posts delivery events to
-- /api/resend-webhook, which matches on that id and records the outcome, so the
-- worker page can say "Delivered", "Bounced: check the address", or "Marked as
-- spam". A link copied for texting is recorded as such, which also tells the admin
-- that any emailed link is now dead.
--
-- The columns restart on every send. A bounce on last week's email says nothing
-- about this week's.

alter table "public"."users"
  add column if not exists "invite_email_id" text,
  add column if not exists "invite_delivery_status" text,
  add column if not exists "invite_delivery_detail" text,
  add column if not exists "invite_delivery_status_at" timestamp with time zone;

alter table "public"."users"
  drop constraint if exists "users_invite_delivery_status_check";

alter table "public"."users"
  add constraint "users_invite_delivery_status_check" check (
    "invite_delivery_status" is null
    or "invite_delivery_status" in (
      'sent',
      'link_copied',
      'delivery_delayed',
      'delivered',
      'bounced',
      'failed',
      'complained'
    )
  );

-- The webhook looks a worker up by Resend id on every event, including events for
-- other apps on the same Resend account that match nothing.
create index if not exists "users_invite_email_id_idx"
  on "public"."users" ("invite_email_id")
  where "invite_email_id" is not null;

comment on column "public"."users"."invite_email_id" is
  'Resend message id of the latest invitation email. Matched by /api/resend-webhook. Null when the latest invitation was a copied link.';

comment on column "public"."users"."invite_delivery_status" is
  'Outcome of the latest invitation: sent, link_copied, delivery_delayed, delivered, bounced, failed, complained.';

comment on column "public"."users"."invite_delivery_detail" is
  'Reason text from Resend for a bounce or failure, when it gives one.';

comment on column "public"."users"."invite_delivery_status_at" is
  'When invite_delivery_status last changed.';
