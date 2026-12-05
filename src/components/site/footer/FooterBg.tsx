"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { FooterBg as BgSettings } from "@/config/footer-bg";
import { animations, type BgProps } from "./bg/registry";

type Loaded = { id: string; Component: ComponentType<BgProps> };

// The animation (its file and its WebGL setup) wakes up when the bottom of the page is this many screens away.
const NEAR_SCREENS = 1.5;

// The animated layer of the footer. Nothing is rendered unless Animated is chosen and its animation exists.
// It loads the animation file only then, pauses outside the screen and (Pinned curtain) while the footer is covered,
// and stays off with reduced motion.
export function FooterBg({ bg }: { bg: BgSettings }) {
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [run, setRun] = useState(false);
  // Nothing is downloaded or started until the bottom of the page is near.
  const [near, setNear] = useState(false);
  const id = bg.animation;
  const entry = bg.mode === "animated" ? animations[id] : undefined;
  // Only an animation that was loaded for the id that is chosen now.
  const Anim = entry && loaded?.id === id ? loaded.Component : null;

  useEffect(() => {
    if (!entry || near) return;
    const check = () => {
      const left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      if (left < window.innerHeight * NEAR_SCREENS) setNear(true);
    };
    // The first look is a moment later, so the page is already drawn.
    const first = window.setTimeout(check, 0);
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.clearTimeout(first);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [entry, near]);

  useEffect(() => {
    if (!entry || !near || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    void entry.load().then((m) => {
      if (alive) setLoaded({ id, Component: m.default });
    });
    return () => {
      alive = false;
    };
  }, [entry, id, near]);

  useEffect(() => {
    const el = box.current;
    if (!el || !Anim) return;
    let inView = false;
    const covered = () => {
      const curtain = el.closest<HTMLElement>('.footer-curtain[data-curtain="on"]');
      return curtain ? (parseFloat(getComputedStyle(curtain).getPropertyValue("--fc-open")) || 0) <= 0 : false;
    };
    const sync = () => setRun(inView && !covered());
    const watch = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    watch.observe(el);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, [Anim]);

  if (!entry) return null;
  return (
    <div ref={box} aria-hidden className="fb-layer">
      {Anim && <Anim run={run} />}
    </div>
  );
}