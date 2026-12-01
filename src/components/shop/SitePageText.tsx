"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { family } from "@/components/site/DesignHeading";
import type { SiteTextSet } from "@/config/site-content";
import { spPositionParts, spSizeCss, spWidthCss, type SiteTextStyle } from "@/config/site-page-text";

// How long a text that leaves stays in the page: a little longer than the longest exit in styles/site-page-text.css.
const LEAVE_MS = 1000;

// The three levels of one text. A level that is empty is not drawn.
function Lines({ set, look }: { set: SiteTextSet; look: SiteTextStyle }) {
  const lines = [
    { Tag: "h2", text: set.main, s: look.main, cls: "font-display leading-[1.02] tracking-tight" },
    { Tag: "h3", text: set.h2, s: look.h2, cls: "font-display leading-[1.1] tracking-tight" },
    { Tag: "h4", text: set.h3, s: look.h3, cls: "font-body leading-snug" },
  ] as const;
  return (
    <>
      {lines.map(({ Tag, text, s, cls }) =>
        text ? (
          <Tag
            key={Tag}
            className={`${cls} whitespace-pre-line`}
            style={{
              color: s.color,
              fontFamily: family(s.font),
              fontSize: spSizeCss[s.size],
              fontWeight: s.face === "bold" ? 700 : 400,
              fontStyle: s.face === "italic" ? "italic" : "normal",
            }}
          >
            {text}
          </Tag>
        ) : null,
      )}
    </>
  );
}

// The texts of the site-page. One text stands still. Two or more take turns by themselves (Fade, Slide right or
// Roll down, chosen in Customize). All the texts sit in ONE cell of a grid, so the block is as tall as the tallest
// text and nothing jumps. The first text does not play an entrance of its own: it comes with the site-page.
export function SitePageText({
  sets,
  look,
  seconds,
  autoplay,
}: {
  sets: SiteTextSet[];
  look: SiteTextStyle;
  seconds: number;
  autoplay: boolean;
}) {
  const count = sets.length;
  const [idx, setIdx] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [moved, setMoved] = useState(false);
  const cur = useRef(0);

  useEffect(() => {
    if (count < 2 || !autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let leave: number | undefined;
    const timer = window.setInterval(() => {
      const from = cur.current % count;
      const to = (from + 1) % count;
      cur.current = to;
      setMoved(true);
      setPrev(from);
      setIdx(to);
      window.clearTimeout(leave);
      leave = window.setTimeout(() => setPrev(null), LEAVE_MS);
    }, Math.max(2, seconds) * 1000);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(leave);
    };
  }, [count, autoplay, seconds]);

  const active = count > 0 ? idx % count : 0;
  const away = prev !== null && count > 0 ? prev % count : -1;

  return (
    <div
      className="sp-stack"
      data-v={spPositionParts[look.pos].v}
      style={{ "--sp-w": spWidthCss[look.width], textAlign: look.align } as CSSProperties}
    >
      {sets.map((set, i) => {
        const live = i === active;
        const state = live ? (moved ? "in" : "on") : i === away ? "out" : "idle";
        return (
          <div
            key={i}
            className="sp-text sp-set"
            data-state={state}
            data-change={look.change}
            aria-hidden={live ? undefined : true}
            inert={!live}
          >
            <Lines set={set} look={look} />
          </div>
        );
      })}
    </div>
  );
}