// Brings a panel that was just opened into view. The canvas glides (the panel itself does not move) until the
// panel sits fully inside the clear part of the screen, which is the canvas without the menu at the left.
// Only a CLICK asks for this (askReveal): opening the admin again, or restoring panels, moves nothing.
import { getView, setView } from "./canvas-view";

const WIDE = "(min-width: 1024px)";
const PAD = 24; // space kept between the panel and the edge of the screen (px)
const TTL = 8000; // how long a click waits for its panel to appear (the server may need a moment)
const MS = 280; // length of the glide

const pending = new Map<string, number>();

// A click says: "when the panel with this key shows up, bring it into view". The key is the id of the panel in the
// page (pn-...) or the name of the panel on its screen (panelId).
export function askReveal(key: string): void {
  const now = Date.now();
  for (const [name, until] of pending) if (until < now) pending.delete(name);
  pending.set(key, now + TTL);
}

// A panel that shows up asks if somebody wanted it in view. True once, then the wish is gone.
export function takeReveal(...keys: (string | undefined)[]): boolean {
  const now = Date.now();
  let hit = false;
  for (const key of keys) {
    if (!key) continue;
    const until = pending.get(key);
    if (until === undefined) continue;
    pending.delete(key);
    if (until >= now) hit = true;
  }
  return hit;
}

// How far (px) a span must move to sit inside [lo, hi]. A span too big for the room gets its start at lo.
function fit(start: number, end: number, lo: number, hi: number): number {
  if (end - start >= hi - lo) return lo - start;
  if (start < lo) return lo - start;
  if (end > hi) return hi - end;
  return 0;
}

let token = 0;

export function revealPanel(el: HTMLElement): void {
  if (typeof window === "undefined") return;
  // One frame later, so the panel has its place and its size.
  window.requestAnimationFrame(() => glide(el));
}

function glide(el: HTMLElement): void {
  if (!el.isConnected || !window.matchMedia(WIDE).matches) return;
  const cv = document.querySelector<HTMLElement>(".cv");
  if (!cv || !cv.contains(el)) return;
  const box = el.getBoundingClientRect();
  if (box.width < 1 || box.height < 1) return;

  const room = cv.getBoundingClientRect();
  const raw = parseFloat(getComputedStyle(cv).getPropertyValue("--al-aside-w"));
  const menu = Number.isFinite(raw) ? raw : 256;
  const dx = fit(box.left, box.right, room.left + menu + PAD, room.right - PAD);
  const dy = fit(box.top, box.bottom, room.top + PAD, room.bottom - PAD);
  if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;

  const path = window.location.pathname;
  const from = getView(path);
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setView(path, { x: from.x + dx, y: from.y + dy, z: from.z });
    return;
  }

  const id = ++token;
  const t0 = performance.now();
  let lastX = from.x;
  let lastY = from.y;
  const step = (now: number) => {
    if (id !== token || window.location.pathname !== path) return;
    const cur = getView(path);
    // Somebody else moved the canvas in the meantime (a drag, the wheel): leave it alone.
    if (cur.x !== lastX || cur.y !== lastY) return;
    const p = Math.min(1, (now - t0) / MS);
    const e = 1 - Math.pow(1 - p, 3);
    setView(path, { x: from.x + dx * e, y: from.y + dy * e, z: cur.z });
    const set = getView(path);
    lastX = set.x;
    lastY = set.y;
    if (p < 1) window.requestAnimationFrame(step);
  };
  window.requestAnimationFrame(step);
}