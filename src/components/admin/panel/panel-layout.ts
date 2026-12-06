// Where each panel of the admin was dragged to and how big it was made. Saved in this browser only.
// A key is "<address of the screen>|<panel id>", so every screen remembers its own panels.

export type PanelBox = { x: number; y: number; w: number | null; h: number | null };

const KEY = "inkpage-admin-panels-v1";

let boxes: Record<string, PanelBox> | null = null;
let watching = false;
const listeners = new Set<() => void>();

function num(v: unknown, lo: number, hi: number): number | null {
  return typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
}

function readBox(v: unknown): PanelBox | null {
  if (typeof v !== "object" || v === null) return null;
  const r = v as Record<string, unknown>;
  const x = num(r.x, -6000, 6000);
  const y = num(r.y, -6000, 6000);
  if (x === null || y === null) return null;
  return { x, y, w: num(r.w, 260, 3000), h: num(r.h, 140, 3000) };
}

function load(): Record<string, PanelBox> {
  if (boxes) return boxes;
  const out: Record<string, PanelBox> = {};
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (typeof parsed === "object" && parsed !== null) {
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        const box = readBox(value);
        if (box) out[key] = box;
      }
    }
  } catch {
    // Private mode or broken data: start empty.
  }
  boxes = out;
  return out;
}

function emit(): void {
  for (const listener of listeners) listener();
}

function commit(next: Record<string, PanelBox>): void {
  boxes = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // The layout then only lasts until the page is closed.
  }
  emit();
}

// The same object every time until something changes (useSyncExternalStore needs that).
export function getBoxes(): Record<string, PanelBox> {
  return load();
}

export function subscribeBoxes(listener: () => void): () => void {
  listeners.add(listener);
  if (!watching) {
    watching = true;
    // Another tab of the admin changed the layout.
    window.addEventListener("storage", (e) => {
      if (e.key !== KEY) return;
      boxes = null;
      emit();
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

export function setBox(key: string, box: PanelBox): void {
  const next = { ...load() };
  if (box.x === 0 && box.y === 0 && box.w === null && box.h === null) delete next[key];
  else next[key] = box;
  commit(next);
}

// Forgets every panel of one screen (prefix = "<address>|").
export function tidyScreen(prefix: string): void {
  const next: Record<string, PanelBox> = {};
  for (const [key, value] of Object.entries(load())) if (!key.startsWith(prefix)) next[key] = value;
  commit(next);
}

export function hasMovedOn(prefix: string): boolean {
  return Object.keys(load()).some((key) => key.startsWith(prefix));
}