// Where the admin canvas was moved to and how far it was zoomed, per screen. Saved in this browser only.
// A view is the place of the canvas (x, y) and its zoom (z). The key is the address of the screen.

export type CanvasView = { x: number; y: number; z: number };

export const homeView: CanvasView = { x: 0, y: 0, z: 1 };
export const Z_MIN = 0.6;
export const Z_MAX = 1.4;

const KEY = "inkpage-admin-view-v1";
const LIMIT = 8000;

let views: Record<string, CanvasView> | null = null;
let saveTimer: number | null = null;
const listeners = new Set<() => void>();

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function readView(v: unknown): CanvasView | null {
  if (typeof v !== "object" || v === null) return null;
  const r = v as Record<string, unknown>;
  if (typeof r.x !== "number" || typeof r.y !== "number" || typeof r.z !== "number") return null;
  if (![r.x, r.y, r.z].every(Number.isFinite)) return null;
  return { x: clamp(r.x, -LIMIT, LIMIT), y: clamp(r.y, -LIMIT, LIMIT), z: clamp(r.z, Z_MIN, Z_MAX) };
}

function load(): Record<string, CanvasView> {
  if (views) return views;
  const out: Record<string, CanvasView> = {};
  try {
    // The view lives only as long as this tab (sessionStorage). The old permanent copy is removed once.
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Nothing to remove.
    }
    const raw = window.sessionStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (typeof parsed === "object" && parsed !== null) {
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        const view = readView(value);
        if (view) out[key] = view;
      }
    }
  } catch {
    // Private mode or broken data: start empty.
  }
  views = out;
  return out;
}

function save(): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(load()));
  } catch {
    // The view then only lasts until the page is closed.
  }
}

// The same object every time until something changes (useSyncExternalStore needs that).
export function getView(path: string): CanvasView {
  return load()[path] ?? homeView;
}

export function subscribeView(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Changes the view at once (memory) and saves it a moment later, so a drag or a wheel does not write on every event.
export function setView(path: string, view: CanvasView): void {
  const next = { ...load() };
  const v: CanvasView = {
    x: Math.round(clamp(view.x, -LIMIT, LIMIT)),
    y: Math.round(clamp(view.y, -LIMIT, LIMIT)),
    z: Math.round(clamp(view.z, Z_MIN, Z_MAX) * 1000) / 1000,
  };
  if (v.x === 0 && v.y === 0 && v.z === 1) delete next[path];
  else next[path] = v;
  views = next;
  for (const listener of listeners) listener();
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 250);
}

// Zooms so the point (px, py), measured from the top left of the canvas, stays where it is.
export function zoomAt(path: string, px: number, py: number, to: number): void {
  const v = getView(path);
  const z = clamp(to, Z_MIN, Z_MAX);
  const r = z / v.z;
  setView(path, { x: px - (px - v.x) * r, y: py - (py - v.y) * r, z });
}