"use client";

import "@/styles/admin-panel.css";
import "@/styles/admin-feedback.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useContext, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ActionResult, FormAction, ResultAction } from "@/types/form";
import { CloseEdit } from "./EditLinks";
import { mergeTarget } from "./edit-list";
import { Movable } from "./Movable";
import { CloseLink } from "./PanelBlock";
import { PanelDirty } from "./panel-dirty";
import { PanelScope, PanelWhoContext } from "./PanelIdentity";

type Props = {
  // The old way: the action redirects and the page shows the message.
  action?: FormAction;
  // The new way (phase B): the action returns the result and nothing redirects. The panel shows a toast
  // and keeps what you typed when saving fails.
  resultAction?: ResultAction;
  // New way only: where to go after a good save (for example the list, after Add).
  doneHref?: string;
  title: string;
  saveLabel: string;
  closeHref?: string;
  // Names the panel on its screen, so its place is remembered.
  panelId?: string;
  // The id of the panel in the page. A panel of an item (inside PanelIdentity) sets it by itself.
  domId?: string;
  // When this text changes, the inputs are made again from the saved data. Give it a fingerprint of the saved
  // data: after a good save the fields show what was saved and a file picked before is gone.
  resetKey?: string;
  // Outside the form but inside the panel (for example the delete button).
  footer?: ReactNode;
  children: ReactNode;
};

type Upload = "busy" | "ok" | "error" | null;

function Status({ dirty, busy, busyLabel }: { dirty: boolean; busy: boolean; busyLabel: string }) {
  const { pending } = useFormStatus();
  const state = pending || busy ? "saving" : dirty ? "dirty" : "clean";
  const text = state === "saving" ? busyLabel : state === "dirty" ? "Unsaved changes" : "Up to date";
  return (
    <span className="pn-pill" data-state={state} role="status">
      {text}
    </span>
  );
}

// A panel that is one form. The header holds the title, the save state and the Save button,
// so Save is always in sight and there is only one Save per panel. You drag the panel by its header.
// Parts inside can call PanelDirty when they change something that is not a typed input (adding a row).
export function PanelForm({
  action,
  resultAction,
  doneHref,
  title,
  saveLabel,
  closeHref,
  panelId,
  domId,
  resetKey,
  footer,
  children,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // A panel of an item knows who it is: its place, its id and its x follow from that.
  const who = useContext(PanelWhoContext);
  const effPanelId = panelId ?? (who ? `item-${who.id}` : "form");
  const effDomId = domId ?? (who ? `pn-${who.id}` : undefined);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [upload, setUpload] = useState<Upload>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!resultAction) {
      setDirty(false);
      return;
    }
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const hasFile = Array.from(form.querySelectorAll<HTMLInputElement>('input[type="file"]')).some(
      (input) => (input.files?.length ?? 0) > 0,
    );
    const data = new FormData(form);
    setSaved(false);
    setUpload(hasFile ? "busy" : null);

    startTransition(async () => {
      let result: ActionResult;
      try {
        result = await resultAction(data);
      } catch {
        result = { ok: false, message: "Could not reach the server. Check your connection and try again." };
      }
      pushToast(result.ok ? "ok" : "error", result.message);
      if (result.ok) {
        setDirty(false);
        setSaved(true);
      }
      if (hasFile) setUpload(result.ok ? "ok" : "error");
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setSaved(false);
        setUpload(null);
      }, 2500);
      // The result can say where to go (Add product opens the new product). Otherwise doneHref.
      const to = result.ok ? (result.href ?? doneHref) : undefined;
      if (to) router.replace(mergeTarget(to, pathname, params));
    });
  }

  const uploading = upload === "busy";

  return (
    <Movable panelId={effPanelId} domId={effDomId} className="pn">
      <PanelScope.Provider value={effPanelId}>
      <form
        action={resultAction ? undefined : action}
        onSubmit={onSubmit}
        onChange={() => setDirty(true)}
        data-upload={upload ?? undefined}
      >
        <header className="pn-head" data-drag="">
          <div className="pn-head-l">
            <h2 className="pn-title">{title}</h2>
            <Status dirty={dirty} busy={pending} busyLabel={uploading ? "Uploading..." : "Saving..."} />
          </div>
          <div className="pn-head-r">
            <SubmitButton
              variant="accent"
              size="sm"
              busy={pending}
              pendingLabel={uploading ? "Uploading..." : "Saving..."}
            >
              {saved ? "Saved" : saveLabel}
            </SubmitButton>
            {who ? <CloseEdit id={who.id} /> : closeHref && <CloseLink href={closeHref} />}
          </div>
        </header>
        <div className="pn-body">
          <PanelDirty.Provider key={resetKey} value={() => setDirty(true)}>
            {children}
          </PanelDirty.Provider>
        </div>
      </form>
      {footer && <div className="pn-foot">{footer}</div>}
      </PanelScope.Provider>
    </Movable>
  );
}