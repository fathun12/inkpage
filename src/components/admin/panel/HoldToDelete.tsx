"use client";

import "@/styles/admin-feedback.css";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

type Props = {
  label: string;
  // How long the button must be held, in milliseconds.
  ms?: number;
  busy?: boolean;
  // Text while busy. Default: Deleting...
  busyLabel?: string;
  onHold: () => void;
};

// A delete button that cannot be pressed by accident: hold it until it fills. Let go early and nothing happens.
// It also works from the keyboard: hold Enter or Space.
export function HoldToDelete({ label, ms = 1200, busy = false, busyLabel = "Deleting...", onHold }: Props) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const stop = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
    setHolding(false);
  };

  const start = () => {
    if (busy || timer.current !== null) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onHold();
    }, ms);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    start();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      start();
    }
  };

  return (
    <button
      type="button"
      className="hd"
      data-holding={holding ? "" : undefined}
      data-busy={busy ? "" : undefined}
      style={{ "--hd-ms": `${ms}ms` } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="hd-fill" aria-hidden="true" />
      <span className="hd-label">{busy ? busyLabel : holding ? "Keep holding..." : label}</span>
    </button>
  );
}