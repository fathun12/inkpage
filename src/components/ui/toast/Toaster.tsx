"use client";

import "@/styles/admin-toast.css";
import { useEffect, useSyncExternalStore, type CSSProperties } from "react";
import {
  attachToaster,
  dismissToast,
  emptyToasts,
  getToasts,
  subscribeToasts,
  type ToastItem,
} from "./toast-store";

// Draws the toasts at the bottom right. Put it once in a layout.
export function Toaster() {
  const list = useSyncExternalStore(subscribeToasts, getToasts, () => emptyToasts);
  useEffect(() => attachToaster(), []);

  return (
    <div className="at-stack" aria-live="polite">
      {list.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function ToastCard({ item }: { item: ToastItem }) {
  const ok = item.tone === "ok";
  return (
    <div role={ok ? "status" : "alert"} className="at" data-tone={item.tone}>
      <span className="at-ic" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          {ok ? <path d="m5 12 5 5 9-10" /> : <path d="M6 6l12 12M18 6 6 18" />}
        </svg>
      </span>
      <div>
        <p className="at-title">{item.title}</p>
        {item.body && <p className="at-body">{item.body}</p>}
      </div>
      <button type="button" className="at-x" aria-label="Dismiss" onClick={() => dismissToast(item.id)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <span
        className="at-bar"
        style={{ "--at-ms": `${item.ms}ms` } as CSSProperties}
        onAnimationEnd={() => dismissToast(item.id)}
      />
    </div>
  );
}