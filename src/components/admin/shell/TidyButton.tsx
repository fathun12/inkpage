"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { hasMovedOn, subscribeBoxes, tidyScreen } from "@/components/admin/panel/panel-layout";
import { AdminIcon } from "./AdminIcon";

// Shows only when a panel of this screen was moved or resized. One press puts them all back.
export function TidyButton() {
  const pathname = usePathname();
  const prefix = `${pathname}|`;
  const moved = useSyncExternalStore(
    subscribeBoxes,
    () => hasMovedOn(prefix),
    () => false,
  );
  if (!moved) return null;
  return (
    <button
      type="button"
      onClick={() => tidyScreen(prefix)}
      className="hidden items-center gap-2 text-sm text-ink-soft hover:text-ink lg:inline-flex"
    >
      <AdminIcon name="layout" className="size-3.5" />
      Tidy up
    </button>
  );
}