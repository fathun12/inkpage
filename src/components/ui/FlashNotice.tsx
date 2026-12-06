"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Notice } from "@/components/ui/Notice";
import { hasToaster, pushToast, subscribeToasts } from "@/components/ui/toast/toast-store";

type Props = { tone: "error" | "ok"; children: ReactNode };

// Result message of a form. Where a Toaster exists (the admin) it becomes a toast.
// Anywhere else, or if the message is not plain text, it stays the old message that sticks to the top.
export function FlashNotice({ tone, children }: Props) {
  const toasterReady = useSyncExternalStore(subscribeToasts, hasToaster, () => false);
  const text = typeof children === "string" ? children : null;
  const sent = useRef(false);

  useEffect(() => {
    if (toasterReady && text && !sent.current) {
      sent.current = true;
      pushToast(tone, text);
    }
  }, [toasterReady, text, tone]);

  if (toasterReady && text) return null;

  return (
    <div className="animate-rise sticky top-3 z-20">
      <Notice tone={tone}>
        {tone === "error" && <strong>Failed: </strong>}
        {children}
      </Notice>
    </div>
  );
}