"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { HeroCurtain as CurtainSettings } from "@/config/hero-curtain";
import "@/styles/hero-curtain.css";

type Props = {
  settings: CurtainSettings;
  // The hero, made on the server. This component only decides how it stands.
  hero: ReactNode;
  // The page that covers the hero: the sections of Home.
  children: ReactNode;
};

// A scroll step smaller than this (px per frame) is not a direction.
const STEP = 0.5;
// Scrolling up stopped: this long (ms) after the last step, the corners go straight again.
const IDLE_MS = 160;

// Standard: the wrappers have no box, nothing changes. Pinned: the hero is fixed behind the page (hero-curtain.css)
// and the page slides over it. This component sets --hc-h (the room under the hero, on the root, only when the
// hero is resized) and --hc-shift (on the HERO box only, so a change never restyles the whole page; written only
// when the value really changes, which is almost never until the end of the page rises into the screen).
// Corners (Jelly): scrolling up while the top edge of the page is on screen sets data-round="on"; scrolling down or
// stopping removes it (the CSS animates between two states).
export function HeroCurtain({ settings, hero, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const heroBox = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const { mode, round, radius } = settings;

  // The height of the hero, and where the end of the page is.
  useEffect(() => {
    const el = root.current;
    const box = heroBox.current;
    if (!el || !box || mode !== "pinned") return;
    let frame = 0;
    let lastShift = 0;
    let lastCovered = false;
    const measure = () => {
      const h = box.getBoundingClientRect().height;
      if (h > 0) el.style.setProperty("--hc-h", `${h}px`);
    };
    const follow = () => {
      frame = 0;
      // The page fully covers the hero: the hero is switched off (hero-curtain.css), so the animation stops drawing.
      const covered = (page.current?.getBoundingClientRect().top ?? 1) <= 0;
      if (covered !== lastCovered) {
        lastCovered = covered;
        if (covered) el.setAttribute("data-covered", "on");
        else el.removeAttribute("data-covered");
      }
      const raw = el.getBoundingClientRect().bottom - window.innerHeight;
      const shift = Math.min(0, Math.round(raw * 2) / 2);
      if (shift === lastShift) return;
      lastShift = shift;
      box.style.setProperty("--hc-shift", `${shift}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(follow);
    };
    measure();
    follow();
    const watch = new ResizeObserver(() => {
      measure();
      schedule();
    });
    watch.observe(box);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      el.style.removeProperty("--hc-h");
      el.removeAttribute("data-covered");
      box.style.removeProperty("--hc-shift");
    };
  }, [mode]);

  // The corners of the page.
  useEffect(() => {
    const el = root.current;
    const pageEl = page.current;
    if (!el || !pageEl || mode !== "pinned" || round === "off") return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let idle = 0;
    let lastY = window.scrollY;
    let rounded = false;

    const setRound = (v: boolean) => {
      if (v === rounded) return;
      rounded = v;
      if (v) el.setAttribute("data-round", "on");
      else el.removeAttribute("data-round");
    };

    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (reduced.matches) {
        setRound(false);
        return;
      }
      const top = pageEl.getBoundingClientRect().top;
      const showing = top > 0 && top < window.innerHeight;
      if (dy < -STEP && showing) {
        setRound(true);
        window.clearTimeout(idle);
        idle = window.setTimeout(() => setRound(false), IDLE_MS);
      } else if (dy > STEP || !showing) {
        window.clearTimeout(idle);
        setRound(false);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(idle);
      window.removeEventListener("scroll", schedule);
      reduced.removeEventListener("change", schedule);
      el.removeAttribute("data-round");
    };
  }, [mode, round]);

  return (
    <div ref={root} className="hero-curtain" data-hc={mode} style={{ "--hc-r": `${radius}px` } as CSSProperties}>
      <div ref={heroBox} className="hero-curtain-hero">
        {hero}
      </div>
      <div className="hero-curtain-sheet">
        <span className="hc-ear hc-ear-l" aria-hidden="true" />
        <span className="hc-ear hc-ear-r" aria-hidden="true" />
        <div ref={page} className="hero-curtain-page">
          {children}
        </div>
      </div>
    </div>
  );
}