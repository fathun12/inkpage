"use client";

import "@/styles/admin-look.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { getView, homeView, subscribeView } from "@/components/admin/panel/canvas-view";
import { lookDefaults, lookVars } from "@/config/admin-look";
import { cn } from "@/lib/utils";
import { AdminLens } from "./AdminLens";
import { DotGrid } from "./DotGrid";
import { getLook, subscribeLook } from "./look-store";

// The frame of the admin: sets the look (page color, Dot Grid, menu fill) from what is saved in this browser.
// The Dot Grid fills the screen behind everything and moves and zooms WITH the canvas (the same view as the panels).
// The canvas runs under the menu; the glass menu blurs and bends what is behind it.
export function AdminLook({ className, children }: { className?: string; children: ReactNode }) {
  const look = useSyncExternalStore(subscribeLook, getLook, () => lookDefaults);
  const pathname = usePathname();
  const pan = useSyncExternalStore(
    subscribeView,
    () => getView(pathname),
    () => homeView,
  );
  const ref = useRef<HTMLDivElement>(null);
  const { bg, menu } = look;
  const grid = bg.mode === "dots";
  const remap = bg.color !== "primary" || menu.mode !== "none";
  const lens = menu.mode === "glass" && menu.refraction > 0;

  // The canvas runs under the menu, so it needs the width of the menu (--al-aside-w, read by admin-workspace.css).
  useEffect(() => {
    const root = ref.current;
    const aside = root?.querySelector(":scope > aside");
    if (!root || !aside) return;
    const measure = () => root.style.setProperty("--al-aside-w", `${Math.round(aside.getBoundingClientRect().width)}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(aside);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn("al-root", className)}
      style={lookVars(look)}
      data-bgset={bg.color !== "primary" ? "" : undefined}
      data-menu={menu.mode !== "none" ? menu.mode : undefined}
      data-remap={remap ? "" : undefined}
      data-canvas={grid ? "" : undefined}
    >
      {grid && <DotGrid bg={bg} pan={pan} />}
      {lens && <AdminLens menu={menu} rootRef={ref} />}
      {children}
    </div>
  );
}