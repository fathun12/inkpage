// Which panels are open on each screen. Saved in this browser TAB only (sessionStorage): it is gone when the tab
// is closed. It lives outside the forms on purpose: a good Save makes the form again, and this stays.

const KEY = "inkpage-admin-open-v1";
const MAX_PER_SCREEN = 40;

let state: Record<string, string[]> | null = null;
const listeners = new Set<() => void>();
const none: string[] = [];

function load(): Record<string, string[]> {
  if (state) return state;
  const out: Record<string, string[]> = {};
  try {
    const raw = window.sessionStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    if (typeof parsed === "object" && parsed !== null) {
      for (const [screen, list] of Object.entries(parsed as Record<string, unknown>)) {
        if (!Array.isArray(list)) continue;
        const ids = list.filter((x): x is string => typeof x === "string").slice(0, MAX_PER_SCREEN);
        if (ids.length > 0) out[screen] = ids;
      }
    }
  } catch {
    // Private mode or broken data: start empty.
  }
  state = out;
  return out;
}

function commit(next: Record<string, string[]>): void {
  state = next;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Then the open panels only last until the page is reloaded.
  }
  for (const listener of listeners) listener();
}

// The same array every time until something changes (useSyncExternalStore needs that).
export function getOpen(screen: string): string[] {
  return load()[screen] ?? none;
}

export function subscribeOpen(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openPanel(screen: string, id: string): void {
  const cur = getOpen(screen);
  if (cur.includes(id)) return;
  commit({ ...load(), [screen]: [...cur, id].slice(-MAX_PER_SCREEN) });
}

export function closePanel(screen: string, id: string): void {
  const cur = getOpen(screen);
  if (!cur.includes(id)) return;
  const rest = cur.filter((x) => x !== id);
  const next = { ...load() };
  if (rest.length > 0) next[screen] = rest;
  else delete next[screen];
  commit(next);
}