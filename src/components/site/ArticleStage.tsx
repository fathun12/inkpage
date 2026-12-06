"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { arrive, queuePhotos, trackLeaving, watchNear } from "@/lib/motion/reveal-hub";

// The one brain of the Lead layout of Articles. It replaces the Reveal around the Lead and LeadRoll.
// It watches the whole Articles section with ONE IntersectionObserver (no scroll listener, no measuring on every
// scroll) and sets two marks on its box, which styles/lead-motion.css already reads:
//   data-in      the first time 10 percent of the section is on the screen (and its photos are ready): the arrival.
//   data-rolled  (only with Roll on scroll) when less than ROLL_BELOW of the section is on the screen, from the top or
//                from the bottom; removed when UNROLL_AT of it is on the screen again. The gap keeps it from flickering.
// "Shown" is compared with the most of the section that can ever be on the screen, so a section taller than the screen
// (a phone) can reach both limits: the observer steps are scaled by k and rebuilt when the size changes.
const ROLL_BELOW = 0.08;
const UNROLL_AT = 0.1;

type Props = { roll?: boolean; children: ReactNode };

export function ArticleStage({ roll = false, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const found = ref.current;
    if (!found) return;
    const box: HTMLDivElement = found;
    const area: Element = box.closest("section") ?? box;
    let arrived = false;
    let rolled = false;
    let done = false;
    let stopArrive = () => {};
    let seen: IntersectionObserver | null = null;
    let frame = 0;
    let size = "";

    function release() {
      done = true;
      seen?.disconnect();
      seen = null;
      watch.disconnect();
      window.removeEventListener("resize", schedule);
    }

    function look(entries: IntersectionObserverEntry[], k: number) {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const shown = entry.intersectionRatio / k;
      if (shown >= UNROLL_AT - 0.002) {
        if (rolled) {
          rolled = false;
          box.removeAttribute("data-rolled");
        }
        if (!arrived) {
          arrived = true;
          stopArrive = arrive(box, () => box.setAttribute("data-in", ""));
          // Without Roll on scroll nothing more is needed after the arrival.
          if (!roll) release();
        }
      } else if (roll && !rolled && shown <= ROLL_BELOW) {
        rolled = true;
        box.setAttribute("data-rolled", "");
      }
    }

    function build() {
      frame = 0;
      if (done) return;
      const height = area.getBoundingClientRect().height;
      const screen = window.innerHeight;
      if (height <= 0 || screen <= 0) return;
      const key = `${Math.round(height)}x${screen}`;
      if (key === size && seen) return;
      size = key;
      const k = Math.min(height, screen) / height;
      seen?.disconnect();
      seen = new IntersectionObserver((entries) => look(entries, k), {
        threshold: [0, ROLL_BELOW * k, UNROLL_AT * k],
      });
      seen.observe(area);
    }

    function schedule() {
      if (!frame && !done) frame = requestAnimationFrame(build);
    }

    const watch = new ResizeObserver(schedule);
    const offNear = watchNear(area, () => queuePhotos(box));
    const offLeave = trackLeaving(box, area);
    watch.observe(area);
    window.addEventListener("resize", schedule, { passive: true });
    build();

    return () => {
      done = true;
      cancelAnimationFrame(frame);
      seen?.disconnect();
      watch.disconnect();
      window.removeEventListener("resize", schedule);
      offNear();
      offLeave();
      stopArrive();
      box.removeAttribute("data-rolled");
    };
  }, [roll]);

  return (
    <div ref={ref} data-reveal="still">
      {children}
    </div>
  );
}