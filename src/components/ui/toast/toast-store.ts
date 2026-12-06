// Small store for toasts. Any client component can push one; the Toaster draws them.
export type ToastTone = "ok" | "error";
export type ToastItem = { id: number; tone: ToastTone; title: string; body: string | null; ms: number };

const MAX_VISIBLE = 4;
const OK_MS = 4000;
const ERROR_MS = 12000;

export const emptyToasts: ToastItem[] = [];

let items: ToastItem[] = emptyToasts;
let seq = 0;
let toasters = 0;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeToasts(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToasts(): ToastItem[] {
  return items;
}

// True while a Toaster is on the screen. Without one, FlashNotice shows its old inline message.
export function hasToaster(): boolean {
  return toasters > 0;
}

export function attachToaster(): () => void {
  toasters += 1;
  emit();
  return () => {
    toasters -= 1;
    emit();
  };
}

// ok: the text is the title. error: the title is "Failed" and the text is the reason.
export function pushToast(tone: ToastTone, text: string): void {
  seq += 1;
  const item: ToastItem =
    tone === "ok"
      ? { id: seq, tone, title: text, body: null, ms: OK_MS }
      : { id: seq, tone, title: "Failed", body: text, ms: ERROR_MS };
  items = [...items, item].slice(-MAX_VISIBLE);
  emit();
}

export function dismissToast(id: number): void {
  items = items.filter((t) => t.id !== id);
  emit();
}