"use client";

import "@/styles/admin-children.css";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { askReveal } from "@/components/admin/panel/canvas-reveal";
import { hrefWith } from "@/components/admin/panel/edit-list";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";

// Whether the list of articles is open on this screen is in the address: ?list=1.
const PARAM = "list";

function useListState() {
  const pathname = usePathname();
  const params = useSearchParams();
  const open = params.get(PARAM) === "1";
  const toggled = hrefWith(pathname, params, (next) => {
    if (open) next.delete(PARAM);
    else next.set(PARAM, "1");
  });
  return { open, toggled };
}

// Inside the panel of the Articles page: the note, the Write button (opens the list of articles as a panel)
// and the Open Write button (goes to the Write screen).
export function WriteLauncher({ writeHref }: { writeHref: string }) {
  const { open, toggled } = useListState();
  return (
    <>
      <p className="text-xs text-ink-soft">
        The articles themselves are written and managed in Write. You can write here too: press Write to open the
        list of articles.
      </p>
      <div className="cp-pills">
        <Link
          href={toggled}
          replace
          scroll={false}
          className="cp-pill"
          data-on={open ? "" : undefined}
          onClick={() => {
            if (!open) askReveal("list");
          }}
        >
          Write
        </Link>
        <Link href={writeHref} className="cp-pill">
          Open Write
        </Link>
      </div>
    </>
  );
}

// The x of the list panel.
export function CloseList() {
  const { toggled } = useListState();
  return (
    <Link href={toggled} replace scroll={false} aria-label="Close panel" className="pn-x">
      <AdminIcon name="close" />
    </Link>
  );
}