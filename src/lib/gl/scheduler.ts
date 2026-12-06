// The one animation loop of the page. Every WebGL layer (hero, header, footer, admin background) asks this file for
// frames, so the page has ONE requestAnimationFrame and ONE clock instead of one loop per layer.
// It also watches how fast the frames really are. If the page stays slow, it lowers the pixel density of every
// layer a little (never below QUALITY_MIN). The shapes and the motion are not touched, only the sharpness.

// Return true to get the next frame, false to sleep until run() is called again.
export type Tick = (now: number, dt: number) => boolean;

export const QUALITY_MIN = 0.8;
const WARMUP = 180; // frames to ignore after the loop wakes up: the page is still starting (about 3 s)
const WINDOW = 60; // frames averaged for one decision
const SLOW = 0.04; // seconds per frame that counts as slow (25 fps): only a really slow page is lowered
const COOLDOWN = 180; // frames to wait after a step down
const STEP = 0.9;

const running = new Set<Tick>();
const batch: Tick[] = [];
const listeners = new Set<() => void>();
let raf = 0;
let last = 0;
let ready = false;
let quality = 1;
let age = 0;
let sum = 0;
let count = 0;
let rest = 0;

function init() {
  if (ready) return;
  ready = true;
  // After a hidden tab the first gap is huge: start the clock again.
  document.addEventListener("visibilitychange", () => {
    last = 0;
  });
}

function measure(gap: number) {
  if (gap > 0.25) return; // a stall (hidden tab, a long task) is not a speed
  age++;
  if (age < WARMUP) return;
  if (rest > 0) {
    rest--;
    return;
  }
  sum += gap;
  count++;
  if (count < WINDOW) return;
  const mean = sum / count;
  sum = 0;
  count = 0;
  if (mean > SLOW && quality > QUALITY_MIN) {
    quality = Math.max(QUALITY_MIN, quality * STEP);
    rest = COOLDOWN;
    for (const listener of listeners) listener();
  }
}

function loop(now: number) {
  raf = 0;
  const gap = last ? (now - last) / 1000 : 1 / 60;
  last = now;
  measure(gap);
  const dt = Math.min(0.05, Math.max(0.0005, gap));
  batch.length = 0;
  for (const tick of running) batch.push(tick);
  for (const tick of batch) {
    if (!tick(now, dt)) running.delete(tick);
  }
  if (running.size > 0) {
    raf = requestAnimationFrame(loop);
  } else {
    last = 0;
    age = 0;
    sum = 0;
    count = 0;
  }
}

// Asks for frames until the tick says stop. Safe to call again and again.
export function run(tick: Tick): void {
  init();
  running.add(tick);
  if (!raf) raf = requestAnimationFrame(loop);
}

export function stop(tick: Tick): void {
  running.delete(tick);
}

// 1 = full sharpness. Lower when the page is slow.
export function getQuality(): number {
  return quality;
}

export function onQuality(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}