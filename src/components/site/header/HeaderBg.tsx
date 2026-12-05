"use client";

// INKPAGE: the layer behind the header bar. Animated = an animation of the shared registry (the same files the
// footer uses); Media = a picture, GIF or video. Nothing is rendered in Color mode.
import { useEffect, useRef, useState, type ComponentType } from "react";
import type { HeaderBg as BgSettings } from "@/config/header-bg";
import { animations, type BgProps } from "../footer/bg/registry";
import { FooterMedia } from "../footer/FooterMedia";

type Loaded = { id: string; Component: ComponentType<BgProps> };

export function HeaderBg({ bg, media }: { bg: BgSettings; media: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [run, setRun] = useState(false);
  const id = bg.animation;
  const entry = bg.mode === "animated" ? animations[id] : undefined;
  const Anim = entry && loaded?.id === id ? loaded.Component : null;

  // The animation file is fetched only after the page has loaded, so it never competes with the first paint.
  useEffect(() => {
    if (!entry || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let alive = true;
    let timer = 0;
    const start = () => {
      const wait = performance.now() < 4000 ? 1500 : 0;
      timer = window.setTimeout(() => {
        void entry.load().then((m) => {
          if (alive) setLoaded({ id, Component: m.default });
        });
      }, wait);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [entry, id]);

  // Draws only while the bar is on the screen (at the very top of Home the bar is parked above the screen).
  useEffect(() => {
    const el = box.current;
    if (!el || !Anim) return;
    const watch = new IntersectionObserver(([e]) => setRun(e.isIntersecting));
    watch.observe(el);
    return () => watch.disconnect();
  }, [Anim]);

  if (bg.mode === "media") {
    return media ? (
      <div aria-hidden className="hb-layer">
        <FooterMedia url={media} />
      </div>
    ) : null;
  }
  if (!entry) return null;
  return (
    <div ref={box} aria-hidden className="hb-layer">
      {Anim && <Anim run={run} />}
    </div>
  );
}