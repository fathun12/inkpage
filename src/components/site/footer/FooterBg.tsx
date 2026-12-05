"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import type { FooterBg as BgSettings } from "@/config/footer-bg";
import { animations, type BgProps } from "./bg/registry";

type Loaded = { id: string; Component: ComponentType<BgProps> };

// The animated layer of the footer. Nothing is rendered unless Animated is chosen and its animation exists.
// It loads the animation file only then, pauses outside the screen and (Pinned curtain) while the footer is covered,
// and stays off with reduced motion.
export function FooterBg({ bg }: { bg: BgSettings }) {
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [run, setRun] = useState(false);
  const id = bg.animation;
  const entry = bg.mode === "animated" ? animations[id] : undefined;
  // Only an animation that was loaded for the id that is chosen now.
  const Anim = entry && loaded?.id === id ? loaded.Component : null;

  useEffect(() => {
    if (!entry || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    void entry.load().then((m) => {
      if (alive) setLoaded({ id, Component: m.default });
    });
    return () => {
      alive = false;
    };
  }, [entry, id]);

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