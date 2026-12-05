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

// The footer must fit on the screen with this much room left for the bar at the top (px).
// A taller footer would be cut off at the top and could never be read, so it stays Standard.
const HEADER_ROOM = 64;

// Wraps the page and the footer. Standard: the wrappers have no box, nothing changes. Pinned: the footer is fixed to the
// bottom of the screen behind the page, and the page (with its own spacing below) slides up to open it.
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
      for (const name of ["--fc-h", "--fc-r", "--fc-open"]) el.style.removeProperty(name);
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
      const open = Math.min(1, Math.max(0, (window.innerHeight - pageEl.getBoundingClientRect().bottom) / height));
      el.style.setProperty("--fc-open", open.toFixed(3));
      const k = round === "off" || reduced.matches ? 0 : round === "roll" ? Math.sin(Math.PI * open) : Math.min(1, open * 6);
      el.style.setProperty("--fc-r", `${(radius * k).toFixed(1)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    // Turns the curtain on only when the footer fits the screen.
    const measure = () => {
      const h = footEl.getBoundingClientRect().height;
      if (h > 0 && h + HEADER_ROOM <= window.innerHeight) {
        height = h;
        el.style.setProperty("--fc-h", `${h}px`);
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