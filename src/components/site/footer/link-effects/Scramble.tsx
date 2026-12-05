"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?";
const LETTER = /[\p{L}\p{N}]/u;
const FLIP = 45; // ms between two changes of the shuffled letters
const HEAD = 120; // ms before the first letter settles
const TOTAL = 520; // ms until the last letter settles

// Scramble text: when the link (the <a> or <button> around this) is hovered by a mouse or focused with the
// keyboard, the letters shuffle and settle from left to right. Touch and reduced motion: no shuffle.
// The real text stays in the page; the shuffling copy is decorative (aria-hidden).
export function Scramble({ text }: { text: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const fx = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = root.current;
    const out = fx.current;
    const host = box?.closest("a, button");
    if (!box || !out || !host) return;

    const chars = Array.from(text);
    const step = Math.max(1, (TOTAL - HEAD) / Math.max(1, chars.length));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;

    const frame = (p: number) =>
      chars
        .map((c, i) =>
          !LETTER.test(c) || p >= HEAD + i * step ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        )
        .join("");

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      box.removeAttribute("data-run");
    };

    const start = () => {
      if (reduce.matches) return;
      stop();
      const t0 = performance.now();
      let last = 0;
      out.textContent = frame(0);
      // One line: never wrap, so a wider shuffled letter cannot drop the text to a second line. A link that already
      // wraps (a long e-mail) keeps wrapping like the real text.
      const oneLine = box.getBoundingClientRect().height <= parseFloat(getComputedStyle(box).fontSize) * 1.6;
      out.style.whiteSpace = oneLine ? "nowrap" : "normal";
      box.setAttribute("data-run", "");
      const tick = (now: number) => {
        const p = now - t0;
        if (p >= TOTAL) {
          stop();
          return;
        }
        const n = Math.floor(p / FLIP);
        if (n !== last) {
          last = n;
          out.textContent = frame(p);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const onEnter = (event: Event) => {
      if ((event as PointerEvent).pointerType === "touch") return;
      start();
    };
    const onFocus = () => {
      if (host.matches(":focus-visible")) start();
    };

    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", stop);
    host.addEventListener("focus", onFocus);
    host.addEventListener("blur", stop);
    return () => {
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", stop);
      host.removeEventListener("focus", onFocus);
      host.removeEventListener("blur", stop);
      stop();
    };
  }, [text]);

  return (
    <span ref={root} className="fl-scr">
      <span className="fl-scr-real">{text}</span>
      <span ref={fx} className="fl-scr-fx" aria-hidden />
    </span>
  );
}