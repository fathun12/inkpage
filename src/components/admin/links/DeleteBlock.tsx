"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { HoldToDelete } from "@/components/admin/panel/HoldToDelete";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ResultAction } from "@/types/form";

// fields: more values sent with the id (Projects and Writing send return_to).
type Props = { action: ResultAction; id: string; doneHref: string; fields?: Record<string, string> };

// Deletes one block when the button was held long enough. The result comes back as a toast, no redirect.
export function DeleteBlock({ action, id, doneHref, fields = {} }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const run = () => {
    const data = new FormData();
    data.set("id", id);
    for (const [name, value] of Object.entries(fields)) data.set(name, value);
    startTransition(async () => {
      try {
        const result = await action(data);
        pushToast(result.ok ? "ok" : "error", result.message);
        if (result.ok) router.replace(doneHref);
      } catch {
        pushToast("error", "Could not reach the server. Check your connection and try again.");
      }
    });
  };

  return <HoldToDelete label="Hold to delete" busy={pending} onHold={run} />;
}