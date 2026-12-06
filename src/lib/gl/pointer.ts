// One set of pointer listeners for the whole page (instead of five per animation), and a cached box for each layer,
// so a mouse move never forces the browser to measure the page again.

export type PointerHandlers = {
  move?: (event: PointerEvent) => void;
  down?: (event: PointerEvent) => void;
  up?: (event: PointerEvent) => void;
  // The pointer left the window, or the window lost focus.
  leave?: () => void;
};

const subs = new Set<PointerHandlers>();
let attached = false;
// Grows whenever something on the screen may have moved (scroll, resize). A cached box older than this is measured again.
let stamp = 0;

const onMove = (event: PointerEvent) => {
  for (const sub of subs) sub.move?.(event);
};
const onDown = (event: PointerEvent) => {
  for (const sub of subs) sub.down?.(event);
};
const onUp = (event: PointerEvent) => {
  for (const sub of subs) sub.up?.(event);
};
const onLeave = () => {
  for (const sub of subs) sub.leave?.();
};
const onOut = (event: PointerEvent) => {
  if (!event.relatedTarget) onLeave();
};
const bump = () => {
  stamp++;
};

function attach() {
  if (attached) return;
  attached = true;
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });
  window.addEventListener("pointerout", onOut);
  window.addEventListener("blur", onLeave);
  window.addEventListener("scroll", bump, { passive: true, capture: true });
  window.addEventListener("resize", bump, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
}

function detach() {
  if (!attached) return;
  attached = false;
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerdown", onDown);
  window.removeEventListener("pointerup", onUp);
  window.removeEventListener("pointercancel", onUp);
  window.removeEventListener("pointerout", onOut);
  window.removeEventListener("blur", onLeave);
  window.removeEventListener("scroll", bump, { capture: true });
  window.removeEventListener("resize", bump);
  document.documentElement.removeEventListener("pointerleave", onLeave);
}

export function subscribePointer(handlers: PointerHandlers): () => void {
  subs.add(handlers);
  attach();
  return () => {
    subs.delete(handlers);
    if (subs.size === 0) detach();
  };
}

// Say that boxes may have moved (a layer changed size).
export function bumpRects(): void {
  stamp++;
}

// The box of an element, measured only when needed: after a scroll or a resize, or every 400 ms as a safety.
export function trackRect(el: Element): () => DOMRect {
  let seen = -1;
  let at = 0;
  let rect: DOMRect | null = null;
  return () => {
    const now = performance.now();
    if (!rect || seen !== stamp || now - at > 400) {
      rect = el.getBoundingClientRect();
      seen = stamp;
      at = now;
    }
    return rect;
  };
}