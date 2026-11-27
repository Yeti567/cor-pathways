"use client";

import { useState, useTransition } from "react";
import { Link2 } from "lucide-react";
import { createWorkerInviteLinkAction } from "@/app/admin/actions";

/**
 * Copies a worker's sign-in link so the office can text it, for the worker whose
 * invitation email never shows up. The link is also shown in a box, because the
 * clipboard is refused on some browsers and over plain http.
 */
export function CopyInviteLinkButton({ userId }: { userId: string }) {
  const [pending, startTransition] = useTransition();
  const [link, setLink] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    setMessage(null);

    startTransition(async () => {
      const result = await createWorkerInviteLinkAction(userId);

      if (!result.ok) {
        setLink(null);
        setError(result.error);
        return;
      }

      setLink(result.link);

      try {
        await navigator.clipboard.writeText(result.link);
        setMessage("Link copied. Paste it into a text to the worker.");
      } catch {
        setMessage("Copy the link below and paste it into a text to the worker.");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        className="inline-flex h-9 items-center gap-2 rounded-md border border-[var(--border)] bg-white px-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--primary)] disabled:opacity-60"
        disabled={pending}
        onClick={handleClick}
        title="Makes a sign-in link to send by text, for when the email is not getting through. Replaces any link already emailed."
        type="button"
      >
        <Link2 className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
        {pending ? "Creating link..." : "Copy link to text"}
      </button>
      {error ? <p className="text-xs text-[var(--danger)]">{error}</p> : null}
      {link ? (
        <div className="w-full max-w-md rounded-md border border-[var(--border)] bg-[var(--surface-muted)] p-2 text-xs">
          <p className="mb-1 font-semibold text-[var(--ink)]">{message}</p>
          <input
            aria-label="Sign-in link"
            className="w-full rounded border border-[var(--border)] bg-white px-2 py-1 font-mono text-[11px]"
            onFocus={(event) => event.currentTarget.select()}
            readOnly
            value={link}
          />
          <p className="mt-1 text-[var(--ink-muted)]">
            One use only, and it expires. Treat it like a password: send it to this worker and nobody else.
          </p>
        </div>
      ) : null}
    </div>
  );
}
