"use client";

import { useEffect, useRef } from "react";

// Roll on scroll (Articles, Lead layout). It draws nothing. It marks its parent (the Reveal box around the Lead) with
// data-rolled: set when less than ROLL_BELOW of the whole Articles section is on the screen (from the top or from the
// bottom), removed when UNROLL_AT of it is on the screen again. The small gap between the two keeps it from flickering.
// styles/lead-motion.css does the motion. On every scroll the section is measured again, so the state always matches
// what is on the screen and cannot get stuck. A section taller than the screen (a phone) is measured against the screen
// height, so it can reach both limits.
const ROLL_BELOW = 0.08;
const UNROLL_AT = 0.1;

export function LeadRoll({ enabled }: { enabled: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = marker.current?.parentElement;
    if (!box || !enabled) return;
    const area = box.closest("section") ?? box;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const rect = area.getBoundingClientRect();
      const screen = window.innerHeight;
      if (rect.height <= 0 || screen <= 0) return;
      const seen = Math.max(0, Math.min(rect.bottom, screen) - Math.max(rect.top, 0));
      const shown = seen / Math.min(rect.height, screen);
      if (shown < ROLL_BELOW) box.setAttribute("data-rolled", "");
      else if (shown >= UNROLL_AT) box.removeAttribute("data-rolled");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
      box.removeAttribute("data-rolled");
    };
  }, [enabled]);

  return <span ref={marker} hidden aria-hidden="true" />;
}