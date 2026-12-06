"use client";

import { useTransition, type FormEvent } from "react";
import { HoldToDelete } from "@/components/admin/panel/HoldToDelete";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ResultAction } from "@/types/form";

type Shared = { action: ResultAction; fields: Record<string, string> };

// Sends the fields to the action and shows the result as a toast. Nothing redirects.
async function run(action: ResultAction, fields: Record<string, string>): Promise<void> {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  try {
    const result = await action(data);
    pushToast(result.ok ? "ok" : "error", result.message);
  } catch {
    pushToast("error", "Could not reach the server. Check your connection and try again.");
  }
}

// "Send link again" / "Accept and send link" of an order.
export function SendLinkForm({ action, fields, label, note }: Shared & { label: string; note: string }) {
  const [pending, startTransition] = useTransition();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    startTransition(async () => {
      await run(action, fields);
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <div>
        <SubmitButton size="sm" busy={pending} pendingLabel="Sending...">
          {label}
        </SubmitButton>
      </div>
      <p className="text-xs text-ink-soft">{note}</p>
    </form>
  );
}

// "Mark as refunded": hold the button, so it cannot be pressed by accident.
export function RefundHold({ action, fields }: Shared) {
  const [pending, startTransition] = useTransition();

  return (
    <HoldToDelete
      label="Hold to mark as refunded"
      busyLabel="Marking..."
      busy={pending}
      onHold={() =>
        startTransition(async () => {
          await run(action, fields);
        })
      }
    />
  );
}