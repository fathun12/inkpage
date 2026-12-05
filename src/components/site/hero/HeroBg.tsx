"use client";

// INKPAGE: the animation layer of the hero (Animated). The same animation files as the footer, loaded only when
// chosen, and only after the page has loaded, so the first paint does not wait for them.
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { HeroBg as BgSettings } from "@/config/hero-bg";
import { animations, type BgProps } from "../footer/bg/registry";
import "@/styles/hero-bg.css";

type Loaded = { id: string; Component: ComponentType<BgProps> };

// True when the hero shows an animation that really exists.
export function isHeroAnimated(bg: BgSettings): boolean {
  return bg.mode === "animated" && Boolean(animations[bg.animation]);
}

export function HeroBg({ bg }: { bg: BgSettings }) {
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [run, setRun] = useState(false);
  const id = bg.animation;
  const entry = isHeroAnimated(bg) ? animations[id] : undefined;
  const Anim = entry && loaded?.id === id ? loaded.Component : null;

  useEffect(() => {
    if (!entry) return;
    let alive = true;
    const start = () => {
      void entry.load().then((m) => {
        if (alive) setLoaded({ id, Component: m.default });
      });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      alive = false;
      window.removeEventListener("load", start);
    };
  }, [entry, id]);

  // Draws only while the hero is on the screen.
  useEffect(() => {
    const el = box.current;
    if (!el || !Anim) return;
    const watch = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, [Anim]);

  return (
    <div ref={box} aria-hidden className="hero-bg">
      {Anim && <Anim run={run} quality={0.5} />}
    </div>
  );
}