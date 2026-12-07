"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { addEditId, hrefWith, mergeTarget, parseEditIds } from "@/components/admin/panel/edit-list";
import { askReveal } from "@/components/admin/panel/canvas-reveal";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ActionResult } from "@/types/form";

// Makes an empty draft and opens its panel next to the ones that are open. A failure is a red toast.
// local = the button is not on the Write screen: the new draft opens as a panel on the screen you are on.
export function NewArticleButton({ action, local = false }: { action: () => Promise<ActionResult>; local?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const run = () =>
    start(async () => {
      try {
        const result = await action();
        if (!result.ok) pushToast("error", result.message);
        else if (result.href) {
          const href = result.href;
          const to = local
            ? hrefWith(pathname, params, (next) => {
                const made = new URL(href, "http://admin.local").searchParams.get("edit");
                for (const id of parseEditIds(made)) addEditId(next, id);
              })
            : mergeTarget(href, pathname, params);
          for (const id of parseEditIds(new URL(href, "http://admin.local").searchParams.get("edit"))) {
            askReveal(`pn-${id}`);
          }
          router.replace(to, { scroll: false });
        }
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