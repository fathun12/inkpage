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
import { revealPanel, takeReveal } from "./canvas-reveal";
import { getView } from "./canvas-view";
import { getBoxes, setBox, subscribeBoxes, type PanelBox } from "./panel-layout";

const MIN_W = 260;
const MIN_H = 140;
const BOUND = 6000; // the same limit as the saved layout (panel-layout.ts)
const WIDE = "(min-width: 1024px)";
// The panel you touched last goes on top. This is not saved.
let topZ = 20;

// Brings the panel with this DOM id to the front and into view (a pill of a panel that is already open uses it).
export function raisePanel(domId: string): void {
  const el = document.getElementById(domId);
  if (!el) return;
  el.style.zIndex = String(++topZ);
  revealPanel(el);
}

type Mode = "move" | "x" | "xy";
type Drag = {
  mode: Mode;
  pointer: number;
  startX: number;
  startY: number;
  from: PanelBox;
  // Size of the panel in canvas units (not screen pixels), and the zoom of the canvas when the drag began.
  width: number;
  height: number;
  zoom: number;
  last: PanelBox;
  // The child panels that are open inside this panel when a move begins.
  kids: HTMLElement[];
};

const none: PanelBox = { x: 0, y: 0, w: null, h: null };
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const interactive = "button, a, input, select, textarea, label, summary, [role='button']";

type Props = {
  // Names the panel on its screen (list, form, child, row).
  panelId: string;
  className: string;
  hidden?: boolean;
  domId?: string;
  // Staggers where the panel first appears (0, 1, 2...), so several open panels do not sit on top of each other.
  cascade?: number;
  children: ReactNode;
};

// The outside of a panel. On a wide screen you drag it by its header (the element marked data-drag), make it wider
// from its right edge, and bigger from its corner. Distances are divided by the zoom of the canvas, so the panel
// follows the pointer at any zoom. While you drag, only the style of this one element changes;
// the result is saved once when you let go. There is no wall: the canvas is open (Reset view and Tidy up bring things back).
export function Movable({ panelId, className, hidden, domId, cascade, children }: Props) {
  const pathname = usePathname();
  const key = `${pathname}|${panelId}`;
  const box = useSyncExternalStore(
    subscribeBoxes,
    () => getBoxes()[key] ?? null,
    () => null,
  );
  const drag = useRef<Drag | null>(null);
  const self = useRef<HTMLElement | null>(null);

  // A panel that opens (or comes back after a reload) goes on top of the others. If a click asked for it,
  // the canvas also glides until the panel is in view. A reload asks for nothing, so it moves nothing.
  useEffect(() => {
    const el = self.current;
    if (hidden || !el) return;
    el.style.zIndex = String(++topZ);
    if (takeReveal(panelId, domId)) revealPanel(el);
  }, [hidden, panelId, domId]);

  const vars: Record<string, string> = {};
  if (cascade !== undefined) vars["--pn-i"] = String(cascade);
  if (box) {
    vars["--mx"] = `${box.x}px`;
    vars["--my"] = `${box.y}px`;
    if (box.w !== null) vars["--mw"] = `${box.w}px`;
    if (box.h !== null) vars["--mh"] = `${box.h}px`;
  }
  const style = Object.keys(vars).length > 0 ? (vars as CSSProperties) : undefined;

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const target = e.target as HTMLElement;
    el.style.zIndex = String(++topZ);
    if (!window.matchMedia(WIDE).matches) return;

    // Only what belongs to THIS panel counts: a panel can hold another one (the panel of a row).
    let mode: Mode | null = null;
    const grip = target.closest<HTMLElement>("[data-grip]");
    if (grip && grip.closest("[data-movable]") === el) {
      mode = grip.dataset.grip === "x" ? "x" : "xy";
    } else {
      const handle = target.closest<HTMLElement>("[data-drag]");
      if (handle && handle.closest("[data-movable]") === el) {
        const hit = target.closest(interactive);
        if (!hit || !handle.contains(hit)) mode = "move";
      }
    }
    if (!mode) return;

    const rect = el.getBoundingClientRect();
    const zoom = getView(pathname).z;
    // Child panels that are open stay where they are on screen while this panel is moved.
    const kids =
      mode === "move"
        ? Array.from(el.querySelectorAll<HTMLElement>("[data-movable]")).filter(
            (n) => !n.hidden && n.parentElement?.closest("[data-movable]") === el,
          )
        : [];
    drag.current = {
      mode,
      pointer: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      from: getBoxes()[key] ?? none,
      width: rect.width / zoom,
      height: rect.height / zoom,
      zoom,
      last: getBoxes()[key] ?? none,
      kids,
    };
    el.setPointerCapture(e.pointerId);
    el.setAttribute("data-dragging", "");
    document.body.style.userSelect = "none";
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointer) return;
    const el = e.currentTarget;
    const dx = (e.clientX - d.startX) / d.zoom;
    const dy = (e.clientY - d.startY) / d.zoom;
    if (d.mode === "move") {
      const x = Math.round(clamp(d.from.x + dx, -BOUND, BOUND));
      const y = Math.round(clamp(d.from.y + dy, -BOUND, BOUND));
      d.last = { ...d.from, x, y };
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.setAttribute("data-moved", "");
      // Each open child moves the opposite way, so on screen it does not move.
      for (const kid of d.kids) {
        kid.style.setProperty("--cdx", `${d.from.x - x}px`);
        kid.style.setProperty("--cdy", `${d.from.y - y}px`);
        kid.setAttribute("data-moved", "");
      }
      return;
    }
    const w = Math.round(clamp((d.from.w ?? d.width) + dx, MIN_W, 3000));
    const h = d.mode === "xy" ? Math.round(clamp((d.from.h ?? d.height) + dy, MIN_H, 3000)) : d.from.h;
    d.last = { ...d.from, w, h };
    el.style.setProperty("--mw", `${w}px`);
    el.setAttribute("data-w", "");
    if (h !== null) {
      el.style.setProperty("--mh", `${h}px`);
      el.setAttribute("data-h", "");
    }
  };

  const finish = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointer) return;
    drag.current = null;
    const el = e.currentTarget;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.removeAttribute("data-dragging");
    document.body.style.userSelect = "";
    if (d.last !== d.from) setBox(key, d.last);
    // The saved place of a child is measured from this panel, so it takes the shift that this panel made.
    const dx = d.last.x - d.from.x;
    const dy = d.last.y - d.from.y;
    for (const kid of d.kids) {
      kid.style.removeProperty("--cdx");
      kid.style.removeProperty("--cdy");
      const kidKey = kid.dataset.pkey;
      if (!kidKey) continue;
      const cur = getBoxes()[kidKey];
      if (dx !== 0 || dy !== 0) {
        setBox(kidKey, {
          x: clamp(Math.round((cur?.x ?? 0) - dx), -BOUND, BOUND),
          y: clamp(Math.round((cur?.y ?? 0) - dy), -BOUND, BOUND),
          w: cur?.w ?? null,
          h: cur?.h ?? null,
        });
      } else if (!cur) {
        kid.removeAttribute("data-moved");
      }
    }
  };

  // Double click on the corner or the edge: back to the size the panel had at first (the place stays).
  const onDoubleClick = (e: MouseEvent<HTMLElement>) => {
    const grip = (e.target as HTMLElement).closest<HTMLElement>("[data-grip]");
    if (!grip || grip.closest("[data-movable]") !== e.currentTarget) return;
    const cur = getBoxes()[key];
    if (cur) setBox(key, { ...cur, w: null, h: null });
  };

  return (
    <section
      ref={self}
      id={domId}
      className={className}
      hidden={hidden}
      style={style}
      data-movable=""
      data-pkey={key}
      data-moved={box ? "" : undefined}
      data-w={box && box.w !== null ? "" : undefined}
      data-h={box && box.h !== null ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
      onDoubleClick={onDoubleClick}
    >
      {children}
      <span className="pn-edge" data-grip="x" aria-hidden="true" />
      <span className="pn-grip" data-grip="xy" aria-hidden="true" />
    </section>
  );
}
