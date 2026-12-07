"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { addEditId, editScreen, hrefWith, NEW_ID, parseEditIds, removeEditId } from "./edit-list";
import { askReveal } from "./canvas-reveal";
import { raisePanel } from "./Movable";
import { closePanel, openPanel } from "./panel-open";

function useScreen() {
  const pathname = usePathname();
  const params = useSearchParams();
  return { pathname, params, screen: editScreen(pathname, params.get("tab")) };
}

// The pill of an item. A click adds the item to the open panels. If its panel is already open it only comes
// to the front. It replaces the address (no history entry): panels are not pages to go back to.
export function PillLink({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { pathname, params, screen } = useScreen();
  const isOpen = parseEditIds(params.get("edit")).includes(id);
  const href = hrefWith(pathname, params, (next) => addEditId(next, id));
  return (
    <Link
      href={href}
      replace
      scroll={false}
      className={className}
      aria-current={isOpen ? "true" : undefined}
      onClick={(e) => {
        if (isOpen) {
          e.preventDefault();
          raisePanel(`pn-${id}`);
          return;
        }
        askReveal(`pn-${id}`);
        askReveal("child");
        openPanel(screen, id);
      }}
    >
      {children}
    </Link>
  );
}

// The x of a panel. It takes ONLY this item out of the open panels ("new" closes the panel of a new item).
export function CloseEdit({ id }: { id: string }) {
  const { pathname, params, screen } = useScreen();
  const href = hrefWith(pathname, params, (next) => {
    if (id === NEW_ID) next.delete("new");
    else removeEditId(next, id);
  });
  return (
    <Link
      href={href}
      replace
      scroll={false}
      aria-label="Close panel"
      className="pn-x"
      onClick={() => {
        if (id !== NEW_ID) closePanel(screen, id);
      }}
    >
      <AdminIcon name="close" />
    </Link>
  );
}

// Add: opens the panel of a new item next to the ones that are open (value = the kind, when there is one).
export function NewLink({ value = "1", className, children }: { value?: string; className?: string; children: ReactNode }) {
  const { pathname, params } = useScreen();
  const href = hrefWith(pathname, params, (next) => next.set("new", value));
  return (
    <Link
      href={href}
      replace
      scroll={false}
      className={className}
      onClick={() => {
        askReveal("pn-new");
        askReveal("child");
      }}
    >
      {children}
    </Link>
  );
}