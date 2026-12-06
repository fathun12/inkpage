"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { EDIT_MAX, editScreen, hrefWith, parseEditIds } from "./edit-list";
import { getOpen, openPanel } from "./panel-open";

// Keeps the open panels of a screen in step with this browser tab. What you opened is remembered (panel-open.ts,
// gone when the tab closes). When you come back to the screen, or something sends you to the plain address (a
// delete), the address gets the remembered panels again. Ids that no longer exist (known) are left out.
export function EditSync({ known }: { known: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const screen = editScreen(pathname, params.get("tab"));
  const query = params.toString();
  const knownKey = known.join(",");

  useEffect(() => {
    const exists = new Set(knownKey ? knownKey.split(",") : []);
    const search = new URLSearchParams(query);
    const inUrl = parseEditIds(search.get("edit"));
    // What the address asks for (a link, a new item) is remembered too.
    for (const id of inUrl) if (exists.has(id)) openPanel(screen, id);
    const want = getOpen(screen)
      .filter((id) => exists.has(id))
      .slice(-EDIT_MAX);
    if (want.length === inUrl.length && want.every((id) => inUrl.includes(id))) return;
    const next = hrefWith(pathname, search, (p) => {
      if (want.length > 0) p.set("edit", want.join(","));
      else p.delete("edit");
    });
    router.replace(next, { scroll: false });
  }, [screen, query, knownKey, pathname, router]);

  return null;
}