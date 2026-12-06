"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { editScreen, hrefWith, removeEditId } from "@/components/admin/panel/edit-list";
import { HoldToDelete } from "@/components/admin/panel/HoldToDelete";
import { closePanel } from "@/components/admin/panel/panel-open";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ResultAction } from "@/types/form";

// fields: more values sent with the id (Projects and Writing send return_to).
// doneHref stays in the props for the callers, but after a delete only THIS panel closes: the others stay open.
type Props = { action: ResultAction; id: string; doneHref: string; fields?: Record<string, string> };

// Deletes one item when the button was held long enough. The result comes back as a toast, no redirect.
export function DeleteBlock({ action, id, fields = {} }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const run = () => {
    const data = new FormData();
    data.set("id", id);
    for (const [name, value] of Object.entries(fields)) data.set(name, value);
    startTransition(async () => {
      try {
        const result = await action(data);
        pushToast(result.ok ? "ok" : "error", result.message);
        if (result.ok) {
          closePanel(editScreen(pathname, params.get("tab")), id);
          router.replace(
            hrefWith(pathname, params, (next) => removeEditId(next, id)),
            { scroll: false },
          );
        }
      } catch {
        pushToast("error", "Could not reach the server. Check your connection and try again.");
      }
    });
  };

  return <HoldToDelete label="Hold to delete" busy={pending} onHold={run} />;
}