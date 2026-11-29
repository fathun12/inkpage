"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Motion = "slide" | "fade";

type Props = {
  // The card of every article made for the big slot (left) and for the small slot (right), in the same order.
  left: ReactNode[];
  right: ReactNode[];
  // "page" = both covers change together. "one" = one cover changes at a time, the two take turns.
  step: "page" | "one";
  motion: Motion;
  seconds: number;
};

const GLIDE_MS = 700;
// The small slot starts a little after the big one, so a double change reads as two moves.
const B_DELAY_MS = 120;
const REDUCED = "(prefers-reduced-motion: reduce)";

const css = `
.pair-layer{grid-area:1/1;min-width:0}
@keyframes pair-in-slide{from{transform:translateX(105%)}to{transform:none}}
@keyframes pair-out-slide{from{transform:none}to{transform:translateX(-105%)}}
@keyframes pair-in-fade{from{opacity:0}to{opacity:1}}
@keyframes pair-out-fade{from{opacity:1}to{opacity:0}}
.pair-in-slide{animation:pair-in-slide ${GLIDE_MS}ms cubic-bezier(0.22,1,0.36,1) both}
.pair-out-slide{animation:pair-out-slide ${GLIDE_MS}ms cubic-bezier(0.22,1,0.36,1) both;pointer-events:none}
.pair-in-fade{animation:pair-in-fade ${GLIDE_MS}ms ease both}
.pair-out-fade{animation:pair-out-fade ${GLIDE_MS}ms ease both;pointer-events:none}
.pair-b .pair-layer{animation-delay:${B_DELAY_MS}ms}
@media (prefers-reduced-motion:reduce){.pair-layer{animation:none!important}}
`;

type Slot = { cur: number; prev: number | null; n: number };
type State = { a: Slot; b: Slot; next: number; turn: 0 | 1 };

// One slot: the card on show, and for a moment the card that is leaving. The slot never gets shorter than the tallest
// card it has shown, so the page below does not jump.
function PairSlot({
  nodes,
  slot,
  motion,
  className,
}: {
  nodes: ReactNode[];
  slot: Slot;
  motion: Motion;
  className: string;
}) {
  const [minH, setMinH] = useState(0);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setMinH((h) => Math.max(h, el.offsetHeight)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [slot.n]);

  return (
    <div className={`grid overflow-hidden ${className}`} style={{ minHeight: minH || undefined }}>
      {slot.prev !== null && (
        <div key={`out-${slot.n}`} aria-hidden inert className={`pair-layer pair-out-${motion}`}>
          {nodes[slot.prev]}
        </div>
      )}
      <div
        key={`in-${slot.n}`}
        ref={layer}
        className={slot.prev !== null ? `pair-layer pair-in-${motion}` : "pair-layer"}
      >
        {nodes[slot.cur]}
      </div>
    </div>
  );
}

// Two covers side by side, the big one at the left and the small one at the right, both running to the edge of the
// screen. With more than two articles they change by themselves (no Off): both at once, or one at a time taking turns,
// by a real slide or by a fade. It pauses while the pointer or focus is on it, out of the screen and in a hidden tab.
export function PairSlides({ left, right, step, motion, seconds }: Props) {
  const len = left.length;
  const sliding = len > 2;
  const wrap = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const last = useRef(0);
  const visible = useRef(true);

  const [state, setState] = useState<State>(() => ({
    a: { cur: 0, prev: null, n: 0 },
    b: { cur: len > 1 ? 1 : 0, prev: null, n: 0 },
    next: len > 0 ? 2 % len : 0,
    turn: 0,
  }));

  useEffect(() => {
    if (!sliding) return;
    if (window.matchMedia(REDUCED).matches) return;
    const el = wrap.current;
    last.current = Date.now();
    let watch: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      visible.current = false;
      watch = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting) last.current = Date.now();
      });
      watch.observe(el);
    }
    const id = window.setInterval(() => {
      if (document.hidden || paused.current || !visible.current) return;
      if (Date.now() - last.current < seconds * 1000) return;
      last.current = Date.now();
      setState((s) => {
        if (step === "page") {
          return {
            a: { cur: s.next, prev: s.a.cur, n: s.a.n + 1 },
            b: { cur: (s.next + 1) % len, prev: s.b.cur, n: s.b.n + 1 },
            next: (s.next + 2) % len,
            turn: 0,
          };
        }
        if (s.turn === 0) {
          return { ...s, a: { cur: s.next, prev: s.a.cur, n: s.a.n + 1 }, next: (s.next + 1) % len, turn: 1 };
        }
        return { ...s, b: { cur: s.next, prev: s.b.cur, n: s.b.n + 1 }, next: (s.next + 1) % len, turn: 0 };
      });
    }, 250);
    return () => {
      window.clearInterval(id);
      watch?.disconnect();
    };
  }, [sliding, seconds, step, len]);

  // A leaving card goes away when its motion is over.
  useEffect(() => {
    if (state.a.prev === null) return;
    const t = window.setTimeout(() => setState((s) => ({ ...s, a: { ...s.a, prev: null } })), GLIDE_MS + 60);
    return () => window.clearTimeout(t);
  }, [state.a.n, state.a.prev]);

  useEffect(() => {
    if (state.b.prev === null) return;
    const t = window.setTimeout(
      () => setState((s) => ({ ...s, b: { ...s.b, prev: null } })),
      GLIDE_MS + B_DELAY_MS + 60,
    );
    return () => window.clearTimeout(t);
  }, [state.b.n, state.b.prev]);

  return (
    <div
      ref={wrap}
      className="grid grid-cols-12 items-start gap-2 sm:gap-3"
      onPointerEnter={() => {
        paused.current = true;
      }}
      onPointerLeave={() => {
        paused.current = false;
        last.current = Date.now();
      }}
      onFocus={() => {
        paused.current = true;
      }}
      onBlur={() => {
        paused.current = false;
        last.current = Date.now();
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <PairSlot nodes={left} slot={state.a} motion={motion} className="col-span-7" />
      {len > 1 && <PairSlot nodes={right} slot={state.b} motion={motion} className="pair-b col-span-5" />}
    </div>
  );
}