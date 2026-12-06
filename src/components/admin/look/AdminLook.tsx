"use client";

import "@/styles/admin-look.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { getView, homeView, subscribeView } from "@/components/admin/panel/canvas-view";
import { lookDefaults, lookVars } from "@/config/admin-look";
import { cn } from "@/lib/utils";
import { AdminLens } from "./AdminLens";
import { getLook, subscribeLook } from "./look-store";

const SHOCK_PX = 360; // how far the ring of a click runs
const SHOCK_MS = 650;

// The frame of the admin: sets the look (page color, dot grid, menu fill) from what is saved in this browser.
// The dot grid is CSS (gradients and masks, see admin-look.css). The only JavaScript here writes the place of the
// mouse and of a click into CSS variables, and only when Dot grid is on. No canvas, no WebGL, no loop over dots.
export function AdminLook({ className, children }: { className?: string; children: ReactNode }) {
  const look = useSyncExternalStore(subscribeLook, getLook, () => lookDefaults);
  const pathname = usePathname();
  const view = useSyncExternalStore(
    subscribeView,
    () => getView(pathname),
    () => homeView,
  );
  const ref = useRef<HTMLDivElement>(null);
  const hotRef = useRef<HTMLDivElement>(null);
  const shockRef = useRef<HTMLDivElement>(null);
  const { bg, menu } = look;
  const grid = bg.mode === "dots";
  const hover = grid && bg.hover;
  const shock = grid && bg.shock;

  useEffect(() => {
    const root = ref.current;
    if (!root || (!hover && !shock)) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      raf = 0;
      const hot = hotRef.current;
      if (!hot) return;
      const r = root.getBoundingClientRect();
      hot.style.setProperty("--al-mx", `${x - r.left}px`);
      hot.style.setProperty("--al-my", `${y - r.top}px`);
    };

    const move = (e: PointerEvent) => {
      const hot = hotRef.current;
      if (!fine || !hot) return;
      x = e.clientX;
      y = e.clientY;
      if (!root.hasAttribute("data-hot")) {
        // The light appears where the mouse is (no flight from far away), then grows with a spring.
        const r = root.getBoundingClientRect();
        hot.style.transition = "none";
        hot.style.setProperty("--al-mx", `${x - r.left}px`);
        hot.style.setProperty("--al-my", `${y - r.top}px`);
        void hot.offsetWidth;
        hot.style.transition = "";
        root.setAttribute("data-hot", "");
        return;
      }
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const leave = () => root.removeAttribute("data-hot");

    const down = (e: PointerEvent) => {
      const ring = shockRef.current;
      if (calm || !ring) return;
      const r = root.getBoundingClientRect();
      ring.style.setProperty("--al-sx", `${e.clientX - r.left}px`);
      ring.style.setProperty("--al-sy", `${e.clientY - r.top}px`);
      const frames: Keyframe[] = [
        { "--al-sr": "0px", opacity: 1 },
        { opacity: 1, offset: 0.3 },
        { "--al-sr": `${SHOCK_PX}px`, opacity: 0 },
      ];
      ring.animate(frames, { duration: SHOCK_MS, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" });
    };

    if (hover) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      window.addEventListener("blur", leave);
    }
    if (shock) window.addEventListener("pointerdown", down, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("pointerdown", down);
      root.removeAttribute("data-hot");
    };
  }, [hover, shock]);

  const viewVars = { "--cx": `${view.x}px`, "--cy": `${view.y}px`, "--cz": String(view.z) } as CSSProperties;
  const remap = bg.color !== "primary" || menu.mode !== "none";
  const lens = menu.mode === "glass" && menu.refraction > 0;

  return (
    <div
      ref={ref}
      className={cn("al-root", className)}
      style={lookVars(look)}
      data-bgset={bg.color !== "primary" ? "" : undefined}
      data-menu={menu.mode !== "none" ? menu.mode : undefined}
      data-remap={remap ? "" : undefined}
    >
      {grid && (
        <div className="al-grid" aria-hidden="true" style={viewVars} data-intro={bg.intro ? "" : undefined}>
          <div className="al-base" />
          {hover && <div ref={hotRef} className="al-hot" />}
          {shock && <div ref={shockRef} className="al-shock" />}
        </div>
      )}
      {lens && <AdminLens menu={menu} rootRef={ref} />}
      {children}
    </div>
  );
}