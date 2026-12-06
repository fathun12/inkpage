// Where the admin look is kept: in this browser only (localStorage), read once and shared.
import { lookDefaults, readLook, type AdminLook } from "@/config/admin-look";

const KEY = "inkpage-admin-look-v1";

let current: AdminLook | null = null;
let saveTimer: number | null = null;
const listeners = new Set<() => void>();

// The same object every time until something changes (useSyncExternalStore needs that).
export function getLook(): AdminLook {
  if (current) return current;
  if (typeof window === "undefined") return lookDefaults;
  let raw: unknown = null;
  try {
    const text = window.localStorage.getItem(KEY);
    raw = text ? JSON.parse(text) : null;
  } catch {
    // Private mode or broken data: start from the defaults.
  }
  current = readLook(raw);
  return current;
}

export function subscribeLook(listener: () => void): () => void {
  listeners.add(listener);
  // A change made in another admin tab.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    current = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function save(): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(getLook()));
  } catch {
    // The look then only lasts until the page is closed.
  }
}

// Changes the look at once (memory) and saves it a moment later, so a slider does not write on every move.
export function setLook(next: AdminLook): void {
  current = readLook(next);
  for (const listener of listeners) listener();
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 200);
}

export function updateLook(change: (look: AdminLook) => AdminLook): void {
  setLook(change(getLook()));
}

export function resetLook(): void {
  setLook(lookDefaults);
}