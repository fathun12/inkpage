"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

type Props = {
  // "rise" fades and lifts the box in. "still" only marks it, so a child (a line, a photo) can animate itself.
  variant?: "rise" | "still";
  // "self" = the motion starts when this box is on the screen. "section" = when the section around it is.
  by?: "self" | "section";
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

// How long to wait for the photos inside before showing anyway (ms).
const IMAGE_WAIT_MS = 4000;
// Start downloading photos this far before the box reaches the screen (px).
const PRELOAD_DISTANCE = 1200;
// The motion starts when this part of what is watched is on the screen (0.1 = 10 percent).
const REVEAL_AT = 0.1;
// The browser only reports when one of these limits is crossed. Small steps, so a very tall box is still noticed.
const REVEAL_STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

// A browser does not download a lazy photo while it is hidden by clip-path, so the hidden photos
// are switched to eager here, before the box is shown. Otherwise they would only start after the motion.
function startPhotos(el: Element) {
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

export function Reveal({ variant = "rise", by = "self", delay = 0, className, style, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      startPhotos(el);
      el.setAttribute("data-in", "");
      return;
    }
    // What the browser watches: this box, or the whole section it sits in.
    const area = by === "section" ? (el.closest("section") ?? el) : el;
    let alive = true;

    // 1. Near the screen: start the photos.
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        startPhotos(el);
        near.disconnect();
      },
      { rootMargin: `0px 0px ${PRELOAD_DISTANCE}px 0px` },
    );

    // 2. On the screen: wait for the photos, then two frames, so the hidden state is painted and the motion always plays.
    const show = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // Something taller than 10 screens can never show 10 percent of itself, so 10 percent of the screen counts too.
          if (entry.intersectionRatio < REVEAL_AT && entry.intersectionRect.height < window.innerHeight * REVEAL_AT) {
            continue;
          }
          show.unobserve(entry.target);
          startPhotos(el);
          photosReady(el).then(() => {
            if (!alive) return;
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                if (alive) el.setAttribute("data-in", "");
              });
            });
          });
        }
      },
      { threshold: REVEAL_STEPS },
    );

    // 3. Gone above the screen: while less than 10 percent is left on screen and the box is above it, mark it
    // (data-out). Customize turns the mark into a blur only when "Blur again" is on; otherwise CSS ignores it.
    const leave = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const gone =
            entry.intersectionRatio < REVEAL_AT &&
            entry.intersectionRect.height < window.innerHeight * REVEAL_AT &&
            entry.boundingClientRect.top < 0;
          if (gone) {
            if (el.hasAttribute("data-in")) el.setAttribute("data-out", "");
          } else if (el.hasAttribute("data-out")) {
            el.removeAttribute("data-out");
            el.setAttribute("data-was-out", "");
          }
        }
      },
      { threshold: REVEAL_STEPS },
    );

    near.observe(area);
    show.observe(area);
    leave.observe(area);
    return () => {
      alive = false;
      near.disconnect();
      show.disconnect();
      leave.disconnect();
    };
  }, [by]);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      className={className}
      style={{ ...style, "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}