"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useSlider } from "./useSlider";

type Props = {
  count: number;
  seconds: number;
  // Not used any more: a row with more than one tile always slides by itself (only a visitor's own
  // "reduce motion" setting stops it). Kept so the callers do not need to change.
  autoplay?: boolean;
  // Full width use: the arrows and the first photo keep the side space of the page.
  inset?: boolean;
  // Full width use: only the arrows keep the side space; the tiles run to the edges of the screen.
  bleed?: boolean;
  // The arrows show only while the tiles are wider than the row. When they all fit, nothing moves.
  hideWhenFits?: boolean;
  // Space between the tiles (a Tailwind gap class).
  gap?: string;
  children: ReactNode;
};

// A row of tiles (media, projects) that slides by itself, by dragging and by the arrows (see useSlider).
// The height of the row follows the tiles, so a short tile does not leave empty space under it.
// The tiles come in as children (made on the server), so this file stays small.
export function MediaSlider({
  count,
  seconds,
  inset = false,
  bleed = false,
  hideWhenFits = false,
  gap = "gap-3",
  children,
}: Props) {
  const { track, go, onPointerDown, onClickCapture, pause, resume } = useSlider<HTMLUListElement>(count, seconds);
  // True while the tiles are wider than the row.
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;

    const fit = () => {
      frame = 0;
      setOverflow(el.scrollWidth - el.clientWidth > 1);
      const tiles = Array.from(el.children) as HTMLElement[];
      let tallest = 0;
      // The real height can have a fraction and offsetHeight rounds it down, which cuts the bottom line of a
      // button at the foot of a tile. So it is rounded UP, with 2px spare.
      for (const tile of tiles) tallest = Math.max(tallest, Math.ceil(tile.getBoundingClientRect().height));
      if (tallest < 1) return;
      const next = `${tallest + 2}px`;
      if (el.style.height !== next) el.style.height = next;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };

    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));
    el.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [count, track]);

  const arrow =
    "border border-line px-3 py-1 font-mono text-sm transition-colors duration-(--dur-base) hover:border-ink";
  const showArrows = count > 1 && (!hideWhenFits || overflow);

  return (
    <div onPointerEnter={pause} onPointerLeave={resume} onFocus={pause} onBlur={resume}>
      {showArrows && (
        <div className={`mb-3 flex justify-end gap-2${inset || bleed ? " px-5 sm:px-8" : ""}`}>
          <button type="button" aria-label="Previous" onClick={() => go(-1)} className={arrow}>
            {"\u2190"}
          </button>
          <button type="button" aria-label="Next" onClick={() => go(1)} className={arrow}>
            {"\u2192"}
          </button>
        </div>
      )}
      <ul
        ref={track}
        data-lazy-zone
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={onClickCapture}
        className={`site-cards-track relative flex cursor-grab touch-pan-y select-none items-start ${gap} overflow-hidden active:cursor-grabbing [--slide-h:13rem] sm:[--slide-h:16rem]${
          inset ? " px-5 sm:px-8" : ""
        }`}
      >
        {children}
      </ul>
    </div>
  );
}