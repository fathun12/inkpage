"use client";

import "@/styles/admin-look.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { getView, homeView, subscribeView } from "@/components/admin/panel/canvas-view";
import { lookDefaults, lookVars } from "@/config/admin-look";
import { cn } from "@/lib/utils";
import { getLook, subscribeLook } from "./look-store";

// The frame of the admin: sets the look (page color, dots, menu fill) from what is saved in this browser.
// The dots sit behind everything and follow the canvas when it is moved or zoomed (same view as AdminMain).
export function AdminLook({ className, children }: { className?: string; children: ReactNode }) {
  const look = useSyncExternalStore(subscribeLook, getLook, () => lookDefaults);
  const pathname = usePathname();
  const view = useSyncExternalStore(
    subscribeView,
    () => getView(pathname),
    () => homeView,
  );
  const ref = useRef<HTMLDivElement>(null);
  const spot = look.bg.mode === "spot";

  // Interactive dots: the only JavaScript. It writes the pointer place into two CSS variables, once per frame.
  useEffect(() => {
    const root = ref.current;
    if (!root || !spot) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      const r = root.getBoundingClientRect();
      root.style.setProperty("--al-mx", `${x - r.left}px`);
      root.style.setProperty("--al-my", `${y - r.top}px`);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      root.setAttribute("data-hot", "");
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const leave = () => root.removeAttribute("data-hot");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      root.removeAttribute("data-hot");
    };
  }, [spot]);

  const viewVars = { "--cx": `${view.x}px`, "--cy": `${view.y}px`, "--cz": String(view.z) } as CSSProperties;
  const remap = look.bg.color !== "primary" || look.menu.mode !== "none";

  return (
    <div
      ref={ref}
      className={cn("al-root", className)}
      style={lookVars(look)}
      data-bgset={look.bg.color !== "primary" ? "" : undefined}
      data-menu={look.menu.mode !== "none" ? look.menu.mode : undefined}
      data-remap={remap ? "" : undefined}
    >
      {look.bg.mode !== "plain" && <div className="al-dots" aria-hidden="true" style={viewVars} />}
      {spot && <div className="al-hot" aria-hidden="true" style={viewVars} />}
      {children}
    </div>
  );
}