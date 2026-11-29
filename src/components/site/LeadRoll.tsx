"use client";

import { useEffect, useRef } from "react";

// Roll on scroll (Articles, Lead layout). It draws nothing. It marks its parent (the Reveal box around the Lead) with
// data-rolled: set when less than ROLL_BELOW of the Lead is still on the screen, removed when UNROLL_AT is on the
// screen again. In between nothing changes, so it never flickers. styles/lead-motion.css does the motion.
// A Lead taller than the screen (a phone) is measured against the screen height, so it can always reach both limits.
const ROLL_BELOW = 0.4;
const UNROLL_AT = 0.6;

export function LeadRoll({ enabled }: { enabled: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = marker.current?.parentElement;
    if (!box || !enabled || typeof IntersectionObserver === "undefined") return;
    let watcher: IntersectionObserver | null = null;

    // The two limits are fractions of the Lead's height, so they are worked out again when its height or the
    // screen height changes.
    const build = () => {
      watcher?.disconnect();
      const height = box.getBoundingClientRect().height;
      const screen = window.innerHeight;
      if (height <= 0 || screen <= 0) return;
      const part = Math.min(height, screen);
      watcher = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          const view = entry.rootBounds?.height ?? window.innerHeight;
          const base = Math.min(entry.boundingClientRect.height, view);
          const shown = base > 0 ? entry.intersectionRect.height / base : 0;
          if (shown < ROLL_BELOW) box.setAttribute("data-rolled", "");
          else if (shown >= UNROLL_AT) box.removeAttribute("data-rolled");
        },
        { threshold: [0, Math.min(1, (ROLL_BELOW * part) / height), Math.min(1, (UNROLL_AT * part) / height), 1] },
      );
      watcher.observe(box);
    };

    build();
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(build);
    size?.observe(box);
    window.addEventListener("resize", build);
    return () => {
      watcher?.disconnect();
      size?.disconnect();
      window.removeEventListener("resize", build);
      box.removeAttribute("data-rolled");
    };
  }, [enabled]);

  return <span ref={marker} hidden aria-hidden="true" />;
}