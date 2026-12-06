"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { mergeTarget } from "@/components/admin/panel/edit-list";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ActionResult } from "@/types/form";

// Makes an empty draft and opens its panel next to the ones that are open. A failure is a red toast.
export function NewArticleButton({ action }: { action: () => Promise<ActionResult> }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const run = () =>
    start(async () => {
      try {
        const result = await action();
        if (!result.ok) pushToast("error", result.message);
        else if (result.href) router.replace(mergeTarget(result.href, pathname, params), { scroll: false });
      } catch {
        pushToast("error", "Could not reach the server. Check your connection and try again.");
      }
    });

  return (
    <button type="button" className="pl-add" onClick={run} disabled={pending}>
      <AdminIcon name="plus" className="size-3.5" />
      {pending ? "Creating..." : "Add"}
    </button>
  );
}