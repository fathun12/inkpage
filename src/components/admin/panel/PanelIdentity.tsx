"use client";

import { createContext, useMemo, type ReactNode } from "react";

// Who a panel is: the item it edits ("new" for a new item). The panels read it by themselves, so the forms do
// not have to pass the id down: the close button, the place the panel is remembered at and its id in the page
// all follow from it.
export type PanelWho = { id: string };
export const PanelWhoContext = createContext<PanelWho | null>(null);

// The panel a child panel belongs to, so two open items never share their child panels.
export const PanelScope = createContext<string>("");

export function PanelIdentity({ id, children }: { id: string; children: ReactNode }) {
  const who = useMemo(() => ({ id }), [id]);
  return <PanelWhoContext.Provider value={who}>{children}</PanelWhoContext.Provider>;
}