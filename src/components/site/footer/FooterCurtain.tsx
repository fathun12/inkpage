"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { FooterCurtain as CurtainSettings } from "@/config/footer-curtain";
import "@/styles/footer-curtain.css";

type Props = {
  settings: CurtainSettings;
  // The footer, made on the server. This component only decides where it stands.
  footer: ReactNode;
  // The page above the footer.
  children: ReactNode;
};

// Room kept free at the top of the screen for the bar (px). A footer taller than the screen minus this room is pinned
// with its top just under the bar: the page opens one screen of it, then the rest of the footer scrolls as usual.
const HEADER_ROOM = 64;

// Wraps the page and the footer. Standard: the wrappers have no box, nothing changes. Pinned: the footer stays at the
// bottom of the screen behind the page (sticky), and the page slides up to open it.
export function FooterCurtain({ settings, footer, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const { mode, round, radius } = settings;

  useEffect(() => {
    const el = root.current;
    const pageEl = page.current;
    const footEl = foot.current?.firstElementChild;
    if (!el || !pageEl || !footEl) return;

    const reset = () => {
      el.removeAttribute("data-curtain");
      for (const name of ["--fc-h", "--fc-bottom", "--fc-r", "--fc-open"]) el.style.removeProperty(name);
    };
    if (mode !== "pinned") {
      reset();
      return;
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let height = 0;
    let frame = 0;

    // How much of the footer is open (0 to 1) and how round the corners are. One write per frame.
    const paint = () => {
      frame = 0;
      if (height <= 0) return;
      // The page opens the part of the footer that fits on the screen (a taller footer: one screen, then it scrolls on).
      const span = Math.max(1, Math.min(height, window.innerHeight - HEADER_ROOM));
      const open = Math.min(1, Math.max(0, (window.innerHeight - pageEl.getBoundingClientRect().bottom) / span));
      el.style.setProperty("--fc-open", open.toFixed(3));
      const k = round === "off" || reduced.matches ? 0 : round === "roll" ? Math.sin(Math.PI * open) : Math.min(1, open * 6);
      el.style.setProperty("--fc-r", `${(radius * k).toFixed(1)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    // Turns the curtain on. A footer that fits stays at the bottom of the screen (--fc-bottom is 0). A taller one is
    // pinned higher (negative --fc-bottom), so its top sits just under the bar and the rest scrolls after the curtain is open.
    const measure = () => {
      const h = footEl.getBoundingClientRect().height;
      if (h > 0) {
        height = h;
        el.style.setProperty("--fc-h", `${h}px`);
        el.style.setProperty("--fc-bottom", `${Math.min(0, window.innerHeight - HEADER_ROOM - h).toFixed(1)}px`);
        el.setAttribute("data-curtain", "on");
        schedule();
      } else {
        height = 0;
        reset();
      }
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    reduced.addEventListener("change", schedule);
    const sizeWatch = new ResizeObserver(measure);
    sizeWatch.observe(footEl);
    const pageWatch = new ResizeObserver(schedule);
    pageWatch.observe(pageEl);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      reduced.removeEventListener("change", schedule);
      sizeWatch.disconnect();
      pageWatch.disconnect();
      reset();
    };
  }, [mode, round, radius]);

  return (
    <div ref={root} className="footer-curtain">
      <div ref={page} className="footer-curtain-page">
        {children}
      </div>
      <div ref={foot} className="footer-curtain-foot">
        {footer}
      </div>
    </div>
  );
}