"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useSyncExternalStore } from "react";
import { closePanel, getOpen, openPanel, subscribeOpen } from "./panel-open";

const empty: string[] = [];

// The panels that are open on THIS screen. A screen = the address with ?tab=, ?s=, ?edit= and ?new=, so every
// folder of the admin (and every item you edit) remembers its own open panels while the tab lives.
export function useOpenPanels() {
  const pathname = usePathname();
  const params = useSearchParams();
  const screen = `${pathname}?${["tab", "s", "edit", "new"].map((k) => `${k}=${params.get(k) ?? ""}`).join("&")}`;
  const open = useSyncExternalStore(subscribeOpen, () => getOpen(screen), () => empty);
  const show = useCallback((id: string) => openPanel(screen, id), [screen]);
  const hide = useCallback((id: string) => closePanel(screen, id), [screen]);
  const toggle = useCallback(
    (id: string) => (getOpen(screen).includes(id) ? closePanel(screen, id) : openPanel(screen, id)),
    [screen],
  );
  return { open, show, hide, toggle };
}