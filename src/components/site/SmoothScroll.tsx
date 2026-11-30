"use client";

import { useEffect } from "react";

// How long the page takes to catch up with the wheel, in seconds. Bigger = softer and longer.
const TAU = 0.28;

// True when the element under the cursor (or a parent) can scroll by itself in that direction.
function scrollsInside(start: EventTarget | null, dy: number): boolean {
  let el = start instanceof HTMLElement ? start : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === "auto" || overflowY === "scroll") && el.scrollHeight > el.clientHeight) {
      const canMove = dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      if (canMove) return true;
    }
    el = el.parentElement;
  }
  return false;
}

// Smooth wheel scrolling: the page keeps its own scrollbar and sticky, only the position chases the wheel.
// It is only rendered when "Scrolling, Smooth" is On in Customize. Off = the browser scrolls as usual.
export function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (matchMedia("(pointer: coarse)").matches) return;

    let target = 0;
    let current = 0;
    let raf = 0;
    let last = 0;

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const tick = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      current += (target - current) * (1 - Math.exp(-dt / TAU));
      window.scrollTo({ top: current, behavior: "instant" });
      raf = Math.abs(target - current) > 0.3 ? requestAnimationFrame(tick) : 0;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (scrollsInside(e.target, e.deltaY)) return;
      e.preventDefault();
      if (!raf) {
        current = window.scrollY;
        target = current;
        last = performance.now();
      }
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = Math.max(0, Math.min(max, target + e.deltaY * unit));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", stop);
    window.addEventListener("pointerdown", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("pointerdown", stop);
    };
  }, []);

  return null;
}