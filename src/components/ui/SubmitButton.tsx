"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/Button";

type Props = Omit<ComponentProps<typeof Button>, "type"> & {
  pendingLabel?: string;
  // For a form that is sent by code (phase B): the form itself does not know that it is busy.
  busy?: boolean;
};

// Submit button that shows progress: it is disabled and changes its label while the form is being sent.
export function SubmitButton({ children, pendingLabel = "Saving...", busy = false, disabled, ...props }: Props) {
  const status = useFormStatus();
  const pending = status.pending || busy;
  return (
    <Button type="submit" disabled={disabled || pending} aria-busy={pending} {...props}>
      {pending ? (
        <>
          <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}