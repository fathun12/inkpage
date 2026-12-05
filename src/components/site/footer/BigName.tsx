"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { bigNameCut, type BigNameStyle } from "@/config/footer-bigname";
import type { FooterAlign } from "@/config/footer-style";
import { Reveal } from "../Reveal";
import "@/styles/footer-bigname.css";

type Props = {
  // The username.
  text: string;
  // True = above the columns (whole), false = under them (cut off by the band).
  above: boolean;
  align: FooterAlign;
  look: BigNameStyle;
};

const textAlign: Record<FooterAlign, string> = { left: "text-left", center: "text-center", right: "text-right" };

// Reveal Once: it starts when this part of the name is lit by the screen (0.2 = 20 percent).
const GATE = 0.2;
// Reveal Follows the scroll: seconds the shown value needs to catch up with the scroll (same idea as SmoothScroll).
const TAU = 0.16;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// The big name of the footer. Decorative. Wrapped in Reveal so Blur reveal still works on it; its own motion
// (Once or Follows the scroll) is handled here, because with the Pinned curtain the footer is always "on the screen",
// hidden behind the page, so Reveal alone would play the motion before anyone can see it.
export function BigName({ text, above, align, look }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const letters = Array.from(text);
  const cut = bigNameCut[look.font][above ? "above" : "below"];

  useEffect(() => {
    const boxEl = box.current;
    const lineEl = line.current;
    if (!boxEl || !lineEl) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cleanups: Array<() => void> = [];

    // Edge to edge: the size is found so the name is as wide as the screen, and the box leaves its margins.
    const fit = () => {
      if (look.fit !== "edge") {
        for (const name of ["font-size", "margin-left", "width"]) boxEl.style.removeProperty(name);
        return;
      }
      const full = document.documentElement.clientWidth;
      boxEl.style.width = `${full}px`;
      boxEl.style.marginLeft = "0px";
      boxEl.style.fontSize = "100px";
      const natural = lineEl.getBoundingClientRect().width;
      if (natural <= 0) return;
      boxEl.style.fontSize = `${Math.floor((100 * full * 100) / natural) / 100}px`;
      boxEl.style.marginLeft = `${-boxEl.getBoundingClientRect().left}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    document.fonts?.addEventListener("loadingdone", fit);
    void document.fonts?.ready.then(fit);
    cleanups.push(() => {
      window.removeEventListener("resize", fit);
      document.fonts?.removeEventListener("loadingdone", fit);
    });

    // How much of the name is lit, 0 to 1. With the Pinned curtain the footer stands still and the page uncovers
    // it from the bottom up, so it is counted from the bottom edge of the page. Otherwise from the bottom of the screen.
    const read = () => {
      const rect = boxEl.getBoundingClientRect();
      if (rect.height <= 0) return 0;
      const curtain = boxEl.closest<HTMLElement>('.footer-curtain[data-curtain="on"]');
      if (curtain) {
        const page = curtain.querySelector<HTMLElement>(":scope > .footer-curtain-page");
        const edge = page ? page.getBoundingClientRect().bottom : window.innerHeight;
        return clamp01((rect.bottom - edge) / rect.height);
      }
      return clamp01((window.innerHeight - rect.top) / rect.height);
    };

    if (look.reveal === "once") {
      if (reduce.matches) {
        boxEl.setAttribute("data-bn", "in");
      } else {
        const check = () => {
          if (read() < GATE) return;
          boxEl.setAttribute("data-bn", "in");
          window.removeEventListener("scroll", check);
          window.removeEventListener("resize", check);
        };
        window.addEventListener("scroll", check, { passive: true });
        window.addEventListener("resize", check);
        check();
        cleanups.push(() => {
          window.removeEventListener("scroll", check);
          window.removeEventListener("resize", check);
        });
      }
    } else if (reduce.matches) {
      boxEl.style.setProperty("--bn-p", "1");
    } else {
      // Follows the scroll: the scroll only sets the target; the shown value chases it every frame.
      let shown = 0;
      let last = 0;
      let frame = 0;
      const tick = (now: number) => {
        const dt = Math.min(now - last, 50) / 1000;
        last = now;
        const target = read();
        shown += (target - shown) * (1 - Math.exp(-dt / TAU));
        boxEl.style.setProperty("--bn-p", shown.toFixed(4));
        frame = Math.abs(target - shown) > 0.001 ? requestAnimationFrame(tick) : 0;
      };
      const wake = () => {
        if (frame) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      window.addEventListener("scroll", wake, { passive: true });
      window.addEventListener("resize", wake);
      wake();
      cleanups.push(() => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", wake);
        window.removeEventListener("resize", wake);
      });
    }

    return () => {
      for (const stop of cleanups) stop();
    };
  }, [look.fit, look.font, look.reveal, look.split, text]);

  return (
    <Reveal variant="still">
      <div
        ref={box}
        aria-hidden
        data-bn={look.reveal === "once" ? "out" : undefined}
        data-reveal-by={look.reveal}
        data-split={look.split}
        data-font={look.font}
        data-color={look.color}
        data-fit={look.fit}
        className={`bn select-none overflow-hidden whitespace-nowrap text-[clamp(4rem,19vw,15rem)] ${textAlign[align]} ${
          above ? "mb-14 sm:mb-20" : "mt-16 sm:mt-24"
        }`}
        style={{ height: `${cut}em`, "--bn-n": letters.length } as CSSProperties}
      >
        <span className="bn-line block font-voice leading-none">
          <span ref={line} className="bn-text inline-block">
            {look.split === "letters"
              ? letters.map((letter, i) => (
                  <span key={i} className="bn-letter inline-block" style={{ "--i": i } as CSSProperties}>
                    {letter === " " ? "\u00a0" : letter}
                  </span>
                ))
              : text}
          </span>
        </span>
      </div>
    </Reveal>
  );
}