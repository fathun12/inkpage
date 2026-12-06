"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { arrive, queuePhotos, trackLeaving, watchNear, watchShow } from "@/lib/motion/reveal-hub";

type Props = {
  // "rise" fades and lifts the box in. "still" only marks it, so a child (a line, a photo) can animate itself.
  variant?: "rise" | "still";
  // "self" = the motion starts when this box is on the screen. "section" = when the section around it is.
  by?: "self" | "section";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

// The watching itself lives in lib/motion/reveal-hub.ts (shared by every Reveal on the page).
export function Reveal({ variant = "rise", by = "self", delay = 0, className, style, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // What is watched: this box, or the whole section it sits in.
    const area = by === "section" ? (el.closest("section") ?? el) : el;
    let stopArrive = () => {};
    // 1. Near the screen: warm the photos. 2. On the screen: wait for the photos, then data-in.
    // 3. Gone above the screen: data-out (used only by "Blur again").
    const offNear = watchNear(area, () => queuePhotos(el));
    const offShow = watchShow(area, () => {
      stopArrive = arrive(el, () => el.setAttribute("data-in", ""));
    });
    const offLeave = trackLeaving(el, area);
    return () => {
      offNear();
      offShow();
      offLeave();
      stopArrive();
    };
  }, [by]);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      className={className}
      style={{ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}