"use client";

import "@/styles/admin-rows.css";
import "@/styles/admin-children.css";
import { useContext, type ReactNode } from "react";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import type { AdminIconName } from "@/config/admin-menu";
import { askReveal } from "./canvas-reveal";
import { Movable } from "./Movable";
import { PanelScope } from "./PanelIdentity";
import { useOpenPanels } from "./useOpenPanels";

export type ChildDef = {
  id: string;
  // Words on the pill.
  label: string;
  // Title in the header of the panel.
  title: string;
  icon: AdminIconName;
  // How much is saved in it (0 = nothing yet).
  count: number;
  children: ReactNode;
};

// A row of pills and, for each pill, a panel of its own. The panels stay INSIDE the form of the page, so one Save
// sends everything, also what is in a closed panel (a closed panel is only hidden). Several can be open at once.
// Which are open is kept outside the form (panel-open.ts): a Save does not close them, only the x or the pill does.
export function ChildPanels({ items, label }: { items: ChildDef[]; label: string }) {
  const { open, toggle, hide } = useOpenPanels();
  // Inside a panel of an item, the child panels carry that panel's name, so two open items do not share them.
  const scope = useContext(PanelScope);
  const panelOf = (id: string) => (scope ? `child-${scope}-${id}` : `child-${id}`);

  return (
    <>
      <div className="cp-pills" role="group" aria-label={label}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="cp-pill"
            data-on={open.includes(panelOf(item.id)) ? "" : undefined}
            aria-expanded={open.includes(panelOf(item.id))}
            onClick={() => {
              if (!open.includes(panelOf(item.id))) askReveal(panelOf(item.id));
              toggle(panelOf(item.id));
            }}
          >
            <AdminIcon name="plus" className="size-3.5" />
            {item.label}
            {item.count > 0 && <span className="cp-count">{item.count}</span>}
          </button>
        ))}
      </div>

      {items.map((item, i) => (
        <Movable
          key={item.id}
          panelId={panelOf(item.id)}
          className={`pn rs-pop cp-${i + 1}`}
          hidden={!open.includes(panelOf(item.id))}
        >
          <header className="pn-head" data-drag="">
            <div className="pn-head-l">
              <AdminIcon name={item.icon} className="size-4 text-ink-soft" />
              <h4 className="pn-title">{item.title}</h4>
            </div>
            <div className="pn-head-r">
              <button type="button" className="pn-x" aria-label="Close panel" onClick={() => hide(panelOf(item.id))}>
                <AdminIcon name="close" />
              </button>
            </div>
          </header>
          <div className="pn-body">{item.children}</div>
        </Movable>
      ))}
    </>
  );
}