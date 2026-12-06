"use client";

import "@/styles/admin-panel.css";
import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { FormAction } from "@/types/form";
import { Movable } from "./Movable";
import { CloseLink } from "./PanelBlock";
import { PanelDirty } from "./panel-dirty";

type Props = {
  action: FormAction;
  title: string;
  saveLabel: string;
  closeHref?: string;
  // Names the panel on its screen, so its place is remembered.
  panelId?: string;
  // Outside the form but inside the panel (for example the delete button, which is its own form).
  footer?: ReactNode;
  children: ReactNode;
};

function Status({ dirty }: { dirty: boolean }) {
  const { pending } = useFormStatus();
  const state = pending ? "saving" : dirty ? "dirty" : "clean";
  const text = state === "saving" ? "Saving..." : state === "dirty" ? "Unsaved changes" : "Up to date";
  return (
    <span className="pn-pill" data-state={state} role="status">
      {text}
    </span>
  );
}

// A panel that is one form. The header holds the title, the save state and the Save button,
// so Save is always in sight and there is only one Save per panel. You drag the panel by its header.
// Parts inside can call PanelDirty when they change something that is not a typed input (adding a row).
export function PanelForm({ action, title, saveLabel, closeHref, panelId = "form", footer, children }: Props) {
  const [dirty, setDirty] = useState(false);

  return (
    <Movable panelId={panelId} className="pn">
      <form action={action} onChange={() => setDirty(true)} onSubmit={() => setDirty(false)}>
        <header className="pn-head" data-drag="">
          <div className="pn-head-l">
            <h2 className="pn-title">{title}</h2>
            <Status dirty={dirty} />
          </div>
          <div className="pn-head-r">
            <SubmitButton variant="accent" size="sm">
              {saveLabel}
            </SubmitButton>
            {closeHref && <CloseLink href={closeHref} />}
          </div>
        </header>
        <div className="pn-body">
          <PanelDirty.Provider value={() => setDirty(true)}>{children}</PanelDirty.Provider>
        </div>
      </form>
      {footer && <div className="pn-foot">{footer}</div>}
    </Movable>
  );
}