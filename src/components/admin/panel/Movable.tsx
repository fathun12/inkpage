"use client";

import "@/styles/admin-workspace.css";
import { usePathname } from "next/navigation";
import {
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { getBoxes, setBox, subscribeBoxes, type PanelBox } from "./panel-layout";

const MIN_W = 260;
const MIN_H = 140;
const WIDE = "(min-width: 1024px)";
// The panel you touched last goes on top. This is not saved.
let topZ = 20;

type Mode = "move" | "x" | "xy";
type Drag = {
  mode: Mode;
  pointer: number;
  startX: number;
  startY: number;
  from: PanelBox;
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  last: PanelBox;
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
  children: ReactNode;
};

// The outside of a panel. On a wide screen you drag it by its header (the element marked data-drag), make it wider
// from its right edge, and bigger from its corner. While you drag, only the style of this one element changes;
// the result is saved once when you let go.
export function Movable({ panelId, className, hidden, domId, children }: Props) {
  const pathname = usePathname();
  const key = `${pathname}|${panelId}`;
  const box = useSyncExternalStore(
    subscribeBoxes,
    () => getBoxes()[key] ?? null,
    () => null,
  );
  const drag = useRef<Drag | null>(null);

  let style: CSSProperties | undefined;
  if (box) {
    const vars: Record<string, string> = { "--mx": `${box.x}px`, "--my": `${box.y}px` };
    if (box.w !== null) vars["--mw"] = `${box.w}px`;
    if (box.h !== null) vars["--mh"] = `${box.h}px`;
    style = vars as CSSProperties;
  }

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
    const from = getBoxes()[key] ?? none;
    // Where the panel would be without any move. The limits keep a piece of it on the screen.
    const baseLeft = rect.left - from.x;
    const baseTop = rect.top - from.y;
    drag.current = {
      mode,
      pointer: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      from,
      width: rect.width,
      height: rect.height,
      minX: Math.min(from.x, 100 - rect.width - baseLeft),
      maxX: Math.max(from.x, window.innerWidth - 100 - baseLeft),
      minY: Math.min(from.y, -baseTop),
      maxY: Math.max(from.y, window.innerHeight - 60 - baseTop),
      last: from,
    };
    el.setPointerCapture(e.pointerId);
    el.setAttribute("data-dragging", "");
    document.body.style.userSelect = "none";
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointer) return;
    const el = e.currentTarget;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (d.mode === "move") {
      const x = Math.round(clamp(d.from.x + dx, d.minX, d.maxX));
      const y = Math.round(clamp(d.from.y + dy, d.minY, d.maxY));
      d.last = { ...d.from, x, y };
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.setAttribute("data-moved", "");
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
      id={domId}
      className={className}
      hidden={hidden}
      style={style}
      data-movable=""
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