// reveal-hub.ts: the one engine behind every Reveal and the Articles stage (components/site/Reveal.tsx,
// ArticleStage.tsx). Before, every Reveal made its own observers (two of them with 101 steps) and every box
// switched all its photos to "eager" at once. Now:
//  - one IntersectionObserver per kind for the whole page, with 5 steps instead of 101;
//  - the "leave" watcher (needed only by "Blur again") runs only while that setting is On, and follows the setting live;
//  - photos near the screen are warmed up a few at a time when the browser is idle, not all in the same moment;
//    the photos of a box that is really arriving are started at once.
// Nothing here changes how things look or in what order they move.

// The motion starts when this part of what is watched is on the screen (0.1 = 10 percent).
const REVEAL_AT = 0.1;
// Enough steps to notice a box up to 10 screens tall (10 percent of the screen counts too).
const STEPS = [0, 0.01, 0.02, 0.05, 0.1];
// Start warming photos this far before the box reaches the screen (px).
const PRELOAD_DISTANCE = 1200;
// How long to wait for the photos inside before showing anyway (ms).
const IMAGE_WAIT_MS = 4000;
// Photos switched to eager in one idle turn.
const PHOTOS_PER_TICK = 2;

const noop = () => {};

type Registry<F> = Map<Element, Set<F>>;

function register<F>(reg: Registry<F>, obs: IntersectionObserver, el: Element, fn: F): () => void {
  let set = reg.get(el);
  if (!set) {
    set = new Set<F>();
    reg.set(el, set);
    obs.observe(el);
  }
  set.add(fn);
  return () => {
    const now = reg.get(el);
    if (!now) return;
    now.delete(fn);
    if (now.size === 0) {
      reg.delete(el);
      obs.unobserve(el);
    }
  };
}

// Takes every handler of one element out of the registry (a watcher that fires only once).
function take<F>(reg: Registry<F>, obs: IntersectionObserver, el: Element): F[] {
  const set = reg.get(el);
  reg.delete(el);
  obs.unobserve(el);
  return set ? [...set] : [];
}

// ----- near: start the photos -----
const nearReg: Registry<() => void> = new Map();
let nearObs: IntersectionObserver | null = null;

function nearObserver(): IntersectionObserver {
  if (!nearObs) {
    const obs: IntersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) take(nearReg, obs, entry.target).forEach((fn) => fn());
        }
      },
      { rootMargin: `0px 0px ${PRELOAD_DISTANCE}px 0px` },
    );
    nearObs = obs;
  }
  return nearObs;
}

export function watchNear(el: Element, fn: () => void): () => void {
  if (typeof IntersectionObserver === "undefined") {
    fn();
    return noop;
  }
  return register(nearReg, nearObserver(), el, fn);
}

// ----- show: the box is on the screen (10 percent of it, or 10 percent of the screen) -----
const showReg: Registry<() => void> = new Map();
let showObs: IntersectionObserver | null = null;

function showObserver(): IntersectionObserver {
  if (!showObs) {
    const obs: IntersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.intersectionRatio < REVEAL_AT && entry.intersectionRect.height < window.innerHeight * REVEAL_AT) {
            continue;
          }
          take(showReg, obs, entry.target).forEach((fn) => fn());
        }
      },
      { threshold: STEPS },
    );
    showObs = obs;
  }
  return showObs;
}

export function watchShow(el: Element, fn: () => void): () => void {
  if (typeof IntersectionObserver === "undefined") {
    fn();
    return noop;
  }
  return register(showReg, showObserver(), el, fn);
}

// ----- leave: gone above the screen (only used by "Blur again") -----
type LeaveFn = (gone: boolean) => void;
const leaveReg: Registry<LeaveFn> = new Map();
let leaveObs: IntersectionObserver | null = null;
let pageRoot: Element | null = null;
let rootWatch: MutationObserver | null = null;

function blurAgainOn(): boolean {
  return pageRoot?.getAttribute("data-blur-back") === "on";
}

function leaveObserver(): IntersectionObserver {
  if (!leaveObs) {
    leaveObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const fns = leaveReg.get(entry.target);
          if (!fns) continue;
          const gone =
            entry.intersectionRatio < REVEAL_AT &&
            entry.intersectionRect.height < window.innerHeight * REVEAL_AT &&
            entry.boundingClientRect.top < 0;
          fns.forEach((fn) => fn(gone));
        }
      },
      { threshold: STEPS },
    );
  }
  return leaveObs;
}

// The setting changed (Customize): start or stop watching every registered box.
function syncLeave() {
  const obs = leaveObserver();
  const on = blurAgainOn();
  for (const el of leaveReg.keys()) {
    if (on) obs.observe(el);
    else obs.unobserve(el);
  }
}

export function watchLeave(el: Element, fn: LeaveFn): () => void {
  if (typeof IntersectionObserver === "undefined") return noop;
  if (!rootWatch) {
    const root = el.closest(".site-root");
    if (root) {
      pageRoot = root;
      rootWatch = new MutationObserver(syncLeave);
      rootWatch.observe(root, { attributes: true, attributeFilter: ["data-blur-back"] });
    }
  }
  let set = leaveReg.get(el);
  if (!set) {
    set = new Set<LeaveFn>();
    leaveReg.set(el, set);
    if (blurAgainOn()) leaveObserver().observe(el);
  }
  set.add(fn);
  return () => {
    const now = leaveReg.get(el);
    if (!now) return;
    now.delete(fn);
    if (now.size === 0) {
      leaveReg.delete(el);
      leaveObs?.unobserve(el);
    }
  };
}

// Marks a box that went above the screen (data-out) and one that came back (data-was-out). CSS uses the marks only
// while "Blur again" is On.
export function trackLeaving(box: Element, area: Element): () => void {
  return watchLeave(area, (gone) => {
    if (gone) {
      if (box.hasAttribute("data-in")) box.setAttribute("data-out", "");
    } else if (box.hasAttribute("data-out")) {
      box.removeAttribute("data-out");
      box.setAttribute("data-was-out", "");
    }
  });
}

// ----- photos -----
// A browser does not download a lazy photo while it is hidden by clip-path, so the photos of a box are switched
// to eager before the box is shown. Near the screen this is done a few at a time (queuePhotos); for a box that
// is arriving it is done at once (flushPhotos).
const queue: HTMLImageElement[] = [];
let scheduled = false;

function pump() {
  scheduled = false;
  for (let i = 0; i < PHOTOS_PER_TICK && queue.length > 0; i++) {
    const img = queue.shift();
    if (img && img.loading === "lazy") img.loading = "eager";
  }
  if (queue.length > 0) schedule();
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(pump, { timeout: 200 });
  else window.setTimeout(pump, 60);
}

export function queuePhotos(el: Element) {
  for (const img of el.querySelectorAll("img")) {
    if (img.loading === "lazy") queue.push(img);
  }
  if (queue.length > 0) schedule();
}

export function flushPhotos(el: Element) {
  for (const img of el.querySelectorAll("img")) {
    if (img.loading === "lazy") img.loading = "eager";
  }
}

// Resolves when every photo inside the box has loaded (or failed), or after IMAGE_WAIT_MS.
function photosReady(el: Element): Promise<void> {
  const waiting = Array.from(el.querySelectorAll("img"))
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    );
  if (waiting.length === 0) return Promise.resolve();
  return Promise.race([
    Promise.all(waiting).then(() => undefined),
    new Promise<void>((resolve) => window.setTimeout(resolve, IMAGE_WAIT_MS)),
  ]);
}

// A box is arriving: start its photos, wait for them, then two frames (so the hidden state is painted and the
// motion always plays), then call done. Returns a function that cancels it.
export function arrive(el: Element, done: () => void): () => void {
  let alive = true;
  flushPhotos(el);
  void photosReady(el).then(() => {
    if (!alive) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (alive) done();
      });
    });
  });
  return () => {
    alive = false;
  };
}