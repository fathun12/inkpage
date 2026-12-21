"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import "@/styles/footnote.css";

// The reader's footnotes. Hover (mouse) or focus shows a short preview. A click opens the whole note: in the
// right margin when there is room, otherwise as a card at the bottom of the screen. Without this script the
// number is an ordinary link to the note under the article.

const PANEL_W = 288;
const noop = () => () => {};

type Hint = { text: string; style: CSSProperties };
type Panel = { n: number; side: boolean; top: number; left: number; byKey: boolean };

function plainOf(li: HTMLElement): string {
  const clone = li.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('a[href^="#fnref-"]').forEach((a) => a.remove());
  return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function FootnotePeek() {
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [hint, setHint] = useState<Hint | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hoverOk = window.matchMedia("(hover: hover)").matches;
    let showTimer = 0;
    let hideTimer = 0;

    const refOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLAnchorElement>("sup.fn-ref a") : null;
    const numberOf = (a: HTMLAnchorElement) => {
      const n = Number(a.id.replace("fnref-", ""));
      return Number.isInteger(n) ? n : 0;
    };
    const noteOf = (n: number) => document.getElementById(`fn-${n}`);

    const show = (a: HTMLAnchorElement, delay: number) => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      showTimer = window.setTimeout(() => {
        const li = noteOf(numberOf(a));
        if (!li) return;
        const text = plainOf(li);
        const r = a.getBoundingClientRect();
        const left = Math.min(Math.max(r.left + r.width / 2 - 160, 8), window.innerWidth - 328);
        // Above the number when there is room (170 px), otherwise under it.
        const style: CSSProperties =
          r.top >= 170 ? { left, bottom: window.innerHeight - r.top + 8 } : { left, top: r.bottom + 8 };
        setHint({ text: text.length > 600 ? `${text.slice(0, 600).trimEnd()}\u2026` : text, style });
      }, delay);
    };
    const hide = () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => setHint(null), 150);
    };

    const onOver = (e: MouseEvent) => {
      const a = refOf(e.target);
      if (a && hoverOk) show(a, 400);
    };
    const onOut = (e: MouseEvent) => {
      if (refOf(e.target)) hide();
    };
    const onFocusIn = (e: FocusEvent) => {
      const a = refOf(e.target);
      if (a) show(a, 0);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (refOf(e.target)) hide();
    };
    const onScroll = () => {
      window.clearTimeout(showTimer);
      setHint(null);
    };
    const onClick = (e: MouseEvent) => {
      const a = refOf(e.target);
      if (!a) return;
      const n = numberOf(a);
      if (!n || !noteOf(n)) return;
      e.preventDefault();
      window.clearTimeout(showTimer);
      setHint(null);
      const prose = a.closest(".article-prose");
      const edge = prose ? prose.getBoundingClientRect().right : 0;
      const r = a.getBoundingClientRect();
      const side = prose !== null && window.innerWidth - edge >= PANEL_W + 40;
      // Level with the number, in page coordinates, so the note scrolls together with the text.
      const top = r.top + r.height / 2 + window.scrollY;
      const left = edge + window.scrollX + 24;
      // Same number again closes the panel.
      setPanel((prev) => (prev && prev.n === n ? null : { n, side, top, left, byKey: e.detail === 0 }));
    };
    // A new window width moves the column, so close. A phone's address bar only changes the height.
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      setPanel(null);
      setHint(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    // pointerup, not pointerdown, so scrolling with a finger does not close the panel.
    const onPointerUp = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      if (t.closest(".fn-panel") || t.closest("sup.fn-ref")) return;
      setPanel(null);
    };

    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerup", onPointerUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // While a panel is open: mark its number, copy the note into it, and move the focus (keyboard only).
  useEffect(() => {
    if (!panel) return;
    const anchor = document.getElementById(`fnref-${panel.n}`);
    anchor?.setAttribute("data-open", "");
    const li = document.getElementById(`fn-${panel.n}`);
    const body = bodyRef.current;
    if (li && body) {
      const clone = li.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('a[href^="#fnref-"]').forEach((a) => a.remove());
      body.replaceChildren(...Array.from(clone.childNodes));
    }
    if (panel.byKey) closeRef.current?.focus({ preventScroll: true });
    return () => {
      anchor?.removeAttribute("data-open");
      if (panel.byKey) anchor?.focus({ preventScroll: true });
    };
  }, [panel]);

  if (!mounted) return null;
  return createPortal(
    <>
      {hint && (
        <div role="tooltip" className="fn-hint" style={hint.style}>
          {hint.text}
        </div>
      )}
      {panel && (
        <div
          role="dialog"
          aria-label={`Note ${panel.n}`}
          className="fn-panel"
          data-side={panel.side ? "" : undefined}
          style={panel.side ? { top: panel.top, left: panel.left } : undefined}
        >
          <div className="fn-panel-head">
            <span>{panel.n}</span>
            <button ref={closeRef} type="button" aria-label="Close note" onClick={() => setPanel(null)}>
              &times;
            </button>
          </div>
          <div ref={bodyRef} className="fn-panel-body" />
          <a className="fn-panel-go" href={`#fn-${panel.n}`} onClick={() => setPanel(null)}>
            Go to note &darr;
          </a>
        </div>
      )}
    </>,
    document.body,
  );
}