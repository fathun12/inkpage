"use client";

import "@/styles/admin-workspace.css";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { getView, homeView, setView, subscribeView, zoomAt, Z_MAX, Z_MIN } from "@/components/admin/panel/canvas-view";
import { routes } from "@/config/site";

const WIDE = "(min-width: 1024px)";
const interactive = "button, a, input, select, textarea, label, summary, [role='button']";

// The screens made of panels. They are a canvas you can move and zoom. Overview and Analytics are plain pages.
const canvasPaths = [routes.pages, routes.links, routes.shop, routes.series, routes.profileEdit, routes.look, routes.write].map(
  (p) => p.split("?")[0],
);

type Pan = { pointer: number; sx: number; sy: number; fx: number; fy: number; fz: number };

// The work area at the right of the menu.
export function AdminMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const canvas = canvasPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (!canvas) {
    return (
      <main data-plain="" className="min-w-0 flex-1 px-5 py-8 md:h-dvh md:overflow-y-auto md:px-10 md:py-12">
        <div className="mx-auto w-full max-w-4xl">{children}</div>
      </main>
    );
  }
  return <Canvas pathname={pathname}>{children}</Canvas>;
}

// Can something between `from` and `stop` scroll in the direction of the wheel? Then the wheel belongs to it.
function scrollsInside(from: HTMLElement, stop: HTMLElement, dy: number): boolean {
  for (let n: HTMLElement | null = from; n && n !== stop; n = n.parentElement) {
    const oy = getComputedStyle(n).overflowY;
    if ((oy === "auto" || oy === "scroll") && n.scrollHeight > n.clientHeight + 1) {
      if (dy < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
    }
  }
  return false;
}

function Canvas({ pathname, children }: { pathname: string; children: ReactNode }) {
  const view = useSyncExternalStore(
    subscribeView,
    () => getView(pathname),
    () => homeView,
  );
  const ref = useRef<HTMLElement>(null);
  const pan = useRef<Pan | null>(null);

  // The wheel needs a listener that can cancel the default, which React's onWheel cannot do.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!window.matchMedia(WIDE).matches) return;
      const target = e.target as HTMLElement;
      if (!e.ctrlKey && scrollsInside(target, el, e.deltaY)) return; // a panel scrolls its own content
      if (!e.ctrlKey && target.closest("[data-movable]")) {
        e.preventDefault(); // over a panel that cannot scroll: nothing happens, no accidental zoom
        return;
      }
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const v = getView(pathname);
      const k = (e.deltaMode === 1 ? 16 : 1) * e.deltaY * (e.ctrlKey ? 0.01 : 0.0015);
      zoomAt(pathname, e.clientX - rect.left, e.clientY - rect.top, v.z * Math.exp(-k));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [pathname]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!window.matchMedia(WIDE).matches) return;
    const middle = e.button === 1;
    if (e.button !== 0 && !middle) return;
    const target = e.target as HTMLElement;
    if (target.closest(".cv-hud")) return;
    // The left button moves the canvas only from empty space. A panel and its controls keep their own clicks.
    if (!middle && (target.closest("[data-movable]") || target.closest(interactive))) return;
    if (middle) e.preventDefault();
    const v = getView(pathname);
    pan.current = { pointer: e.pointerId, sx: e.clientX, sy: e.clientY, fx: v.x, fy: v.y, fz: v.z };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.setAttribute("data-panning", "");
    document.body.style.userSelect = "none";
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const p = pan.current;
    if (!p || e.pointerId !== p.pointer) return;
    setView(pathname, { x: p.fx + e.clientX - p.sx, y: p.fy + e.clientY - p.sy, z: p.fz });
  };

  const onPointerEnd = (e: PointerEvent<HTMLElement>) => {
    const p = pan.current;
    if (!p || e.pointerId !== p.pointer) return;
    pan.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    e.currentTarget.removeAttribute("data-panning");
    document.body.style.userSelect = "";
  };

  // The middle button must not start the browser's auto scroll, and must not open a link in a new tab.
  const noMiddle = (e: MouseEvent<HTMLElement>) => {
    if (e.button === 1) e.preventDefault();
  };

  const zoomBy = (factor: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    zoomAt(pathname, rect.width / 2, rect.height / 2, view.z * factor);
  };

  const moved = view.x !== 0 || view.y !== 0 || view.z !== 1;
  const layerStyle = { "--cx": `${view.x}px`, "--cy": `${view.y}px`, "--cz": String(view.z) } as CSSProperties;

  return (
    <main
      ref={ref}
      className="cv"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onMouseDown={noMiddle}
      onAuxClick={noMiddle}
    >
      <div className="cv-layer" style={layerStyle}>
        {children}
      </div>
      <div className="cv-hud" role="group" aria-label="Canvas view">
        <button type="button" aria-label="Zoom out" disabled={view.z <= Z_MIN} onClick={() => zoomBy(1 / 1.15)}>
          −
        </button>
        <span className="cv-hud-z">{Math.round(view.z * 100)}%</span>
        <button type="button" aria-label="Zoom in" disabled={view.z >= Z_MAX} onClick={() => zoomBy(1.15)}>
          +
        </button>
        {moved && (
          <button type="button" onClick={() => setView(pathname, homeView)}>
            Reset view
          </button>
        )}
      </div>
    </main>
  );
}