"use client";

import { useEffect, useState, type ComponentType } from "react";
import { animations, type BgProps } from "@/components/site/footer/bg/registry";

type Loaded = { id: string; Component: ComponentType<BgProps> };

// The animated background of the admin. It uses the SAME animation files as the footer and the hero (the registry),
// loaded only when chosen. Each animation pauses by itself on a hidden tab and when it is off the screen.
// It stays off with reduced motion.
export function AdminAnim({ id }: { id: string }) {
  const entry = animations[id];
  const [loaded, setLoaded] = useState<Loaded | null>(null);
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

  if (!entry) return null;
  return (
    <div aria-hidden className="al-anim">
      {Anim && <Anim run quality={0.6} />}
    </div>
  );
}