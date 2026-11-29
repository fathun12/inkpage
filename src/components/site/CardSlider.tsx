"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Block } from "@/types/block";
import "@/styles/writing-motion.css";
import { Reveal } from "./Reveal";
import { useSlider } from "./useSlider";
import { WritingCard } from "./WritingCard";

// "autoplay" is not used any more: a row with more than one card always slides by itself (only a visitor's own
// "reduce motion" setting stops it). It stays in the props so the callers do not need to change.
// "heading": a ready-made title block (font, size, place, text under it). Without it the small label is used.
type Props = {
  items: Block[];
  title: string | null;
  seconds: number;
  autoplay?: boolean;
  spacing?: string;
  id?: string;
  heading?: ReactNode;
};

// The sliding row of cards on Home: slides by itself, by dragging and by the arrows (see useSlider).
export function CardSlider({ items, title, seconds, spacing = "site-py", id = "selected", heading }: Props) {
  const count = items.length;
  const { track, go, onPointerDown, onClickCapture, pause, resume } = useSlider<HTMLUListElement>(count, seconds);

  const arrow =
    "border border-line px-3 py-1 font-mono text-sm transition-colors duration-(--dur-base) hover:border-ink";

  return (
    <section
      id={id}
      aria-label={title ?? "Selected"}
      className={spacing}
      onPointerEnter={pause}
      onPointerLeave={resume}
      onFocus={pause}
      onBlur={resume}
    >
      {heading}
      <div className={`mx-auto flex max-w-6xl items-end justify-between px-5 sm:px-8 ${heading ? "pb-4" : "pb-8"}`}>
        <Reveal>
          {title && !heading ? (
            <h2 className="font-mono text-xs uppercase tracking-widest opacity-70">{title}</h2>
          ) : (
            <span />
          )}
        </Reveal>
        {count > 1 && (
          <div className="flex gap-2">
            <button type="button" aria-label="Previous" onClick={() => go(-1)} className={arrow}>
              {"\u2190"}
            </button>
            <button type="button" aria-label="Next" onClick={() => go(1)} className={arrow}>
              {"\u2192"}
            </button>
          </div>
        )}
      </div>
      <ul
        ref={track}
        onPointerDown={onPointerDown}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={onClickCapture}
        className="site-cards-track -mb-4 mx-auto flex max-w-6xl cursor-grab touch-pan-y select-none gap-6 overflow-hidden px-5 pb-6 active:cursor-grabbing sm:px-8"
      >
        {items.map((block, index) => (
          <li key={block.id} className="shrink-0 basis-[78%] sm:basis-[24rem]">
            <Reveal variant="still">
              <div className="wr-in" style={{ "--i": Math.min(index, 4) } as CSSProperties}>
                <WritingCard block={block} />
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}