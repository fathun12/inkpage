"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "./Reveal";

type Motion = "slide" | "fade";

type Props = {
  // The big card (the newest article). It never changes.
  big: ReactNode;
  // The cards that can sit beside the big one. Two show at once; with more than two they change by themselves.
  side: ReactNode[];
  // The cards of the row under them. Three show at once; with more than three the row slides by itself.
  row: ReactNode[];
  // Row: "page" = the three cards change together, "one" = one card at a time.
  step: "page" | "one";
  motion: Motion;
  seconds: number;
  px: string;
};

const GLIDE_MS = 700;
const ROW_VISIBLE = 3;
// With "Whole page" the three cards of the row start one after the other.
const PAGE_STAGGER_MS = 90;
const REDUCED = "(prefers-reduced-motion: reduce)";

const css = `
.sp-layer{grid-area:1/1;min-width:0}
@keyframes sp-in-slide{from{transform:translateX(105%)}to{transform:none}}
@keyframes sp-out-slide{from{transform:none}to{transform:translateX(-105%)}}
@keyframes sp-in-fade{from{opacity:0}to{opacity:1}}
@keyframes sp-out-fade{from{opacity:1}to{opacity:0}}
.sp-in-slide{animation:sp-in-slide ${GLIDE_MS}ms cubic-bezier(0.22,1,0.36,1) var(--d,0ms) both}
.sp-out-slide{animation:sp-out-slide ${GLIDE_MS}ms cubic-bezier(0.22,1,0.36,1) var(--d,0ms) both;pointer-events:none}
.sp-in-fade{animation:sp-in-fade ${GLIDE_MS}ms ease var(--d,0ms) both}
.sp-out-fade{animation:sp-out-fade ${GLIDE_MS}ms ease var(--d,0ms) both;pointer-events:none}
@media (prefers-reduced-motion:reduce){.sp-layer{animation:none!important}}
`;

type Slot = { cur: number; prev: number | null; n: number; d: number };

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function shuffle(list: number[]): number[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i] as number;
    a[i] = a[j] as number;
    a[j] = t;
  }
  return a;
}

// One place on the page: the card on show, and for a moment the card that is leaving. The place never gets shorter
// than the tallest card it has shown, so the page below does not jump.
function SlotView({
  nodes,
  slot,
  motion,
  onDone,
}: {
  nodes: ReactNode[];
  slot: Slot;
  motion: Motion;
  onDone: (n: number) => void;
}) {
  const [minH, setMinH] = useState(0);
  const layer = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setMinH((h) => Math.max(h, el.offsetHeight)));
    observer.observe(el);
    return () => observer.disconnect();
  }, [slot.n]);

  // The leaving card goes away when its motion is over.
  useEffect(() => {
    if (slot.prev === null) return;
    const t = window.setTimeout(() => done.current(slot.n), GLIDE_MS + slot.d + 60);
    return () => window.clearTimeout(t);
  }, [slot.n, slot.prev, slot.d]);

  const delay = { "--d": `${slot.d}ms` } as CSSProperties;

  return (
    <div className="grid overflow-hidden" style={{ minHeight: minH || undefined }}>
      {slot.prev !== null && (
        <div key={`out-${slot.n}`} aria-hidden inert className={`sp-layer sp-out-${motion}`} style={delay}>
          {nodes[slot.prev]}
        </div>
      )}
      <div
        key={`in-${slot.n}`}
        ref={layer}
        className={slot.prev !== null ? `sp-layer sp-in-${motion}` : "sp-layer"}
        style={delay}
      >
        {nodes[slot.cur]}
      </div>
    </div>
  );
}

// The Spread layout: the newest article big on the left, two cards on the right and a row of cards under them.
// Everything that can change does it by itself (no Off). The two cards on the right take turns and each picks another
// article at random from a bag: no article shows again before every article of the bag has shown, and an article that
// is on the screen is never picked. The row goes through its articles in order, a page or one card at a time.
// It pauses while the pointer or focus is on it, out of the screen and in a hidden tab.
export function SpreadSlides({ big, side, row, step, motion, seconds, px }: Props) {
  const sideCount = Math.min(2, side.length);
  const sideSliding = side.length > 2;
  const rowCount = Math.min(ROW_VISIBLE, row.length);
  const rowSliding = row.length > rowCount;
  const rowSpan = rowCount === 2 ? "md:col-span-6" : "md:col-span-4";

  const wrap = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const visible = useRef(true);
  const lastSide = useRef(0);
  const lastRow = useRef(0);
  const bag = useRef<number[]>([]);
  const sideNow = useRef<number[]>([0, 1]);
  const sideTurn = useRef(0);
  const rowNext = useRef(0);
  const rowTurn = useRef(0);

  const [sideSlots, setSideSlots] = useState<Slot[]>(() =>
    range(sideCount).map((k) => ({ cur: k, prev: null, n: 0, d: 0 })),
  );
  const [rowSlots, setRowSlots] = useState<Slot[]>(() =>
    range(rowCount).map((k) => ({ cur: k, prev: null, n: 0, d: 0 })),
  );

  useEffect(() => {
    if (!sideSliding && !rowSliding) return;
    if (window.matchMedia(REDUCED).matches) return;
    const ms = seconds * 1000;
    const el = wrap.current;
    const start = Date.now();
    lastSide.current = start;
    // The row starts half a turn after the cards on the right, so the two do not move at the same moment.
    lastRow.current = start - ms / 2;
    // The two cards on show count as already seen.
    bag.current = shuffle(range(side.length).filter((i) => i >= sideCount));
    sideNow.current = range(sideCount);
    rowNext.current = row.length > 0 ? rowCount % row.length : 0;

    function changeSide() {
      const slot = sideTurn.current;
      sideTurn.current = slot === 0 ? 1 : 0;
      const blocked = sideNow.current;
      // A new bag when every article of this one has shown (or the rest is on the screen).
      if (!bag.current.some((i) => !blocked.includes(i))) bag.current = shuffle(range(side.length));
      const at = bag.current.findIndex((i) => !blocked.includes(i));
      if (at < 0) return;
      const pick = bag.current.splice(at, 1)[0];
      if (pick === undefined) return;
      sideNow.current[slot] = pick;
      setSideSlots((s) => s.map((sl, i) => (i === slot ? { cur: pick, prev: sl.cur, n: sl.n + 1, d: 0 } : sl)));
    }

    function changeRow() {
      const total = row.length;
      if (step === "page") {
        const from = rowNext.current;
        rowNext.current = (from + rowCount) % total;
        setRowSlots((s) =>
          s.map((sl, k) => ({ cur: (from + k) % total, prev: sl.cur, n: sl.n + 1, d: k * PAGE_STAGGER_MS })),
        );
        return;
      }
      const slot = rowTurn.current;
      rowTurn.current = (slot + 1) % rowCount;
      const pick = rowNext.current;
      rowNext.current = (pick + 1) % total;
      setRowSlots((s) => s.map((sl, k) => (k === slot ? { cur: pick, prev: sl.cur, n: sl.n + 1, d: 0 } : sl)));
    }

    let watch: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== "undefined") {
      visible.current = false;
      watch = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        visible.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          const now = Date.now();
          lastSide.current = now;
          lastRow.current = now - ms / 2;
        }
      });
      watch.observe(el);
    }

    const id = window.setInterval(() => {
      if (document.hidden || paused.current || !visible.current) return;
      const now = Date.now();
      if (sideSliding && now - lastSide.current >= ms) {
        lastSide.current = now;
        changeSide();
      }
      if (rowSliding && now - lastRow.current >= ms) {
        lastRow.current = now;
        changeRow();
      }
    }, 250);

    return () => {
      window.clearInterval(id);
      watch?.disconnect();
    };
  }, [sideSliding, rowSliding, seconds, step, side.length, row.length, rowCount, sideCount]);

  const clearSide = (i: number, n: number) =>
    setSideSlots((s) => s.map((sl, k) => (k === i && sl.n === n ? { ...sl, prev: null } : sl)));
  const clearRow = (i: number, n: number) =>
    setRowSlots((s) => s.map((sl, k) => (k === i && sl.n === n ? { ...sl, prev: null } : sl)));

  return (
    <div
      ref={wrap}
      className={`grid gap-x-8 gap-y-12 ${px} md:grid-cols-12`}
      onPointerEnter={() => {
        paused.current = true;
      }}
      onPointerLeave={() => {
        paused.current = false;
        const now = Date.now();
        lastSide.current = now;
        lastRow.current = now - (seconds * 1000) / 2;
      }}
      onFocus={() => {
        paused.current = true;
      }}
      onBlur={() => {
        paused.current = false;
        const now = Date.now();
        lastSide.current = now;
        lastRow.current = now - (seconds * 1000) / 2;
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className={sideCount > 0 ? "md:col-span-8" : "md:col-span-12"}>
        <Reveal variant="still">
          <div className="rw-rise">{big}</div>
        </Reveal>
      </div>
      {sideCount > 0 && (
        <div className="flex flex-col gap-10 md:col-span-4">
          {sideSlots.map((slot, i) => (
            <Reveal key={i} variant="still" delay={(i + 1) * 80}>
              <div className="rw-rise">
                <SlotView nodes={side} slot={slot} motion={motion} onDone={(n) => clearSide(i, n)} />
              </div>
            </Reveal>
          ))}
        </div>
      )}
      {rowSlots.map((slot, i) => (
        <div key={i} className={rowSpan}>
          <Reveal variant="still" delay={Math.min(i + 3, 5) * 80}>
            <div className="rw-rise">
              <SlotView nodes={row} slot={slot} motion={motion} onDone={(n) => clearRow(i, n)} />
            </div>
          </Reveal>
        </div>
      ))}
    </div>
  );
}