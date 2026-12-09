"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { bigNameBox, bigNameShowRatio, type BigNameStyle } from "@/config/footer-bigname";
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
  // The footer is a Pinned curtain: the whole name shows (the band does not cut it) and it is sized to fit one screen.
  pinned: boolean;
};

const textAlign: Record<FooterAlign, string> = { left: "text-left", center: "text-center", right: "text-right" };

// Reveal Once: it starts when this part of the name is lit by the screen (0.2 = 20 percent).
// With the Pinned curtain it starts almost at once, as soon as the curtain uncovers the name.
const GATE = 0.2;
const GATE_PINNED = 0.04;
// Reveal Follows the scroll: seconds the shown value needs to catch up with the scroll (same idea as SmoothScroll).
const TAU = 0.16;
// Room above the letters, in em: a letter that bounces past its place (letter by letter) is not cut at the top.
// The box grows up by this much and the margins take it back, so the name stays where it was.
const OVER = 0.12;
// With the Pinned curtain the name never gets smaller than this (px), even on a very short screen.
const MIN_SIZE = 48;
// The one screen limit is used only when it keeps at least this share of the edge to edge size. Under it the footer
// cannot fit one screen anyway (a phone), so the name stays as wide as the screen. This also keeps the size the same
// when the address bar of a phone shows or hides and the height changes.
const MIN_SHARE = 0.6;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// The big name of the footer. Decorative. Wrapped in Reveal so Blur reveal still works on it; its own motion
// (Once or Follows the scroll) is handled here, because with the Pinned curtain the footer is always "on the screen",
// hidden behind the page, so Reveal alone would play the motion before anyone can see it.
export function BigName({ text, above, align, look, pinned }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const letters = Array.from(text);
  const whole = above || pinned;
  const cut = bigNameBox(look.font, whole ? "above" : "below", look.show);

  useEffect(() => {
    const boxEl = box.current;
    const lineEl = line.current;
    if (!boxEl || !lineEl) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const cleanups: Array<() => void> = [];
    const curtainEl = boxEl.closest<HTMLElement>(".footer-curtain");
    const topEl = boxEl.closest<HTMLElement>(".sf-top");
    const colsEl = topEl?.querySelector<HTMLElement>(".ft") ?? null;
    const bandEl = boxEl.closest("footer")?.lastElementChild ?? null;

    // Height of the box that shows the name, in em. Auto: the numbers of the config. 100, 70, 50 or 30 percent:
    // measured from the real letters (the top of the tallest letter down to the baseline), so the same part of the
    // letters shows in every font. If the browser cannot measure, the numbers of the config are used.
    let boxEm = cut;
    const measureBox = () => {
      boxEm = cut;
      const mode = look.show;
      if (mode !== "auto") {
        const ctx = document.createElement("canvas").getContext("2d");
        if (ctx) {
          ctx.font = `100px ${getComputedStyle(lineEl).fontFamily}`;
          const m = ctx.measureText(text);
          const up = m.actualBoundingBoxAscent / 100;
          const fa = m.fontBoundingBoxAscent / 100;
          const fd = m.fontBoundingBoxDescent / 100;
          if (up > 0 && fa > 0) {
            // The line is 1em tall: the baseline stands this far from the top of the box.
            const base = (1 - (fa + fd)) / 2 + fa;
            // 100 percent also keeps the little overshoot of round letters below the baseline.
            boxEm = Math.max(0.1, base - up + up * bigNameShowRatio[mode] + (mode === "full" ? 0.03 : 0));
          }
        }
      }
      boxEl.style.setProperty("--bn-cut", `${boxEm}em`);
    };

    // Pinned curtain, name under the columns: the biggest size (px) at which the whole footer (columns, name, band)
    // still fits one screen under the bar. null = no limit (Standard, or the name is above the columns).
    const sizeLimit = (): number | null => {
      if (above || !curtainEl || curtainEl.getAttribute("data-curtain") !== "on" || !topEl || !colsEl || !bandEl) {
        return null;
      }
      const room = parseFloat(getComputedStyle(curtainEl).getPropertyValue("--fc-room")) || 64;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const gap = rem * 0.75;
      const pad = parseFloat(getComputedStyle(topEl).paddingTop) || 0;
      const left =
        window.innerHeight -
        room -
        bandEl.getBoundingClientRect().height -
        pad -
        colsEl.getBoundingClientRect().height -
        gap -
        1;
      // The columns alone are already taller than the screen (a phone): one screen is not possible, so no limit.
      if (left <= 0) return null;
      return Math.max(MIN_SIZE, Math.floor((left / boxEm) * 100) / 100);
    };

    // Edge to edge: the size is found so the name is as wide as the screen, and the box leaves its margins.
    // With the Pinned curtain it is also kept small enough for the footer to fit one screen (then it is centered).
    let lastW = 0;
    let lastH = 0;
    const fit = () => {
      measureBox();
      lastW = document.documentElement.clientWidth;
      lastH = window.innerHeight;
      if (look.fit !== "edge") {
        for (const name of ["font-size", "margin-left", "width", "text-align"]) boxEl.style.removeProperty(name);
        return;
      }
      boxEl.style.width = `${lastW}px`;
      boxEl.style.marginLeft = "0px";
      boxEl.style.textAlign = "";
      boxEl.style.fontSize = "100px";
      const natural = lineEl.getBoundingClientRect().width;
      if (natural <= 0) return;
      let size = Math.floor((100 * lastW * 100) / natural) / 100;
      const limit = sizeLimit();
      if (limit !== null && limit < size && limit >= size * MIN_SHARE) {
        size = limit;
        boxEl.style.textAlign = "center";
      }
      boxEl.style.fontSize = `${size}px`;
      boxEl.style.marginLeft = `${-boxEl.getBoundingClientRect().left}px`;
    };
    // The bar of a phone shows and hides while scrolling and fires resize: a small change of height is not a new fit.
    const onResize = () => {
      if (document.documentElement.clientWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) return;
      fit();
    };
    fit();
    window.addEventListener("resize", onResize);
    document.fonts?.addEventListener("loadingdone", fit);
    void document.fonts?.ready.then(fit);
    // The columns or the band change size (a font loads, a text is edited): the room for the name changes.
    const sizeWatch = new ResizeObserver(() => fit());
    if (colsEl) sizeWatch.observe(colsEl);
    if (bandEl) sizeWatch.observe(bandEl);
    // FooterCurtain turns the curtain on after this effect has run: fit again and check the reveal again when it does.
    let poke = () => {};
    const curtainWatch = new MutationObserver(() => {
      fit();
      poke();
    });
    if (curtainEl) curtainWatch.observe(curtainEl, { attributes: true, attributeFilter: ["data-curtain"] });
    cleanups.push(() => {
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener("loadingdone", fit);
      sizeWatch.disconnect();
      curtainWatch.disconnect();
    });

    // How much of the name is lit, 0 to 1. With the Pinned curtain the footer stands still and the page uncovers
    // it from the bottom up, so it is counted from the bottom edge of the page. Otherwise from the bottom of the screen.
    const read = () => {
      const rect = boxEl.getBoundingClientRect();
      if (rect.height <= 0) return 0;
      const curtain = boxEl.closest<HTMLElement>('.footer-curtain[data-curtain="on"]');
      // Pinned, but the curtain is not on yet (FooterCurtain switches it on right after this mounts): nothing is lit.
      if (!curtain && pinned) return 0;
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
        // Scrolling down: the name rises as soon as it is uncovered. Scrolling up: it stays (it does not go down).
        // Covered completely (the curtain is shut): hidden again at once, so it rises again the next time it opens.
        const gate = pinned ? GATE_PINNED : GATE;
        // Pinned curtain: the curtain says by itself how open it is (--fc-open, 0 = fully shut). The name hides only
        // at 0 and rises again as soon as the curtain opens a little. Scrolling up never hides it before the curtain is shut.
        const curtainOpen = (): number | null => {
          const c = boxEl.closest<HTMLElement>('.footer-curtain[data-curtain="on"]');
          if (!c) return null;
          const v = parseFloat(getComputedStyle(c).getPropertyValue("--fc-open"));
          return Number.isFinite(v) ? v : null;
        };
        const check = () => {
          const lit = curtainOpen() ?? read();
          const now = boxEl.getAttribute("data-bn");
          if (lit >= gate) {
            if (now !== "in") {
              // Commit the hidden state first, so the way in always animates.
              void boxEl.offsetHeight;
              boxEl.setAttribute("data-bn", "in");
            }
          } else if (lit <= 0 && now !== "out") {
            boxEl.setAttribute("data-bn", "out");
          }
        };
        // Checked one frame after the scroll, so --fc-open (set by FooterCurtain on the same scroll) is already new.
        let raf = 0;
        const later = () => {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(check);
        };
        window.addEventListener("scroll", later, { passive: true });
        window.addEventListener("resize", later);
        poke = check;
        check();
        cleanups.push(() => {
          cancelAnimationFrame(raf);
          window.removeEventListener("scroll", later);
          window.removeEventListener("resize", later);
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
      poke = wake;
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
  }, [above, cut, pinned, look.fit, look.font, look.reveal, look.show, look.split, text]);

  return (
    <Reveal variant="still" className={above ? undefined : "bn-slot"}>
      <div
        ref={box}
        aria-hidden
        data-bn={look.reveal === "once" ? "out" : undefined}
        data-reveal-by={look.reveal}
        data-split={look.split}
        data-font={look.font}
        data-color={look.color}
        data-fit={look.fit}
        data-place={above ? "above" : "below"}
        className={`bn select-none overflow-hidden whitespace-nowrap text-[clamp(4rem,19vw,15rem)] ${textAlign[align]}`}
        style={{ "--bn-n": letters.length, "--bn-cut": `${cut}em`, "--bn-o": `${OVER}em` } as CSSProperties}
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