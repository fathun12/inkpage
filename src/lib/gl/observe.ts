// One ResizeObserver and one IntersectionObserver for every WebGL layer of the page.

const sizeCallbacks = new Map<Element, Set<() => void>>();
let sizeObserver: ResizeObserver | null = null;

// Calls back when the element changes size (and once when it starts being watched).
export function watchSize(el: Element, callback: () => void): () => void {
  if (!sizeObserver) {
    sizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const set = sizeCallbacks.get(entry.target);
        if (set) for (const fn of set) fn();
      }
    });
  }
  let set = sizeCallbacks.get(el);
  if (!set) {
    set = new Set();
    sizeCallbacks.set(el, set);
    sizeObserver.observe(el);
  }
  set.add(callback);
  return () => {
    const current = sizeCallbacks.get(el);
    if (!current) return;
    current.delete(callback);
    if (current.size === 0) {
      sizeCallbacks.delete(el);
      sizeObserver?.unobserve(el);
      if (sizeCallbacks.size === 0) {
        sizeObserver?.disconnect();
        sizeObserver = null;
      }
    }
  };
}

const seenCallbacks = new Map<Element, Set<(visible: boolean) => void>>();
let seenObserver: IntersectionObserver | null = null;

// Calls back with true when any part of the element is on the screen, false when none is.
export function watchVisible(el: Element, callback: (visible: boolean) => void): () => void {
  if (!seenObserver) {
    seenObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const set = seenCallbacks.get(entry.target);
        if (set) for (const fn of set) fn(entry.isIntersecting);
      }
    });
  }
  let set = seenCallbacks.get(el);
  if (!set) {
    set = new Set();
    seenCallbacks.set(el, set);
    seenObserver.observe(el);
  }
  set.add(callback);
  return () => {
    const current = seenCallbacks.get(el);
    if (!current) return;
    current.delete(callback);
    if (current.size === 0) {
      seenCallbacks.delete(el);
      seenObserver?.unobserve(el);
      if (seenCallbacks.size === 0) {
        seenObserver?.disconnect();
        seenObserver = null;
      }
    }
  };
}