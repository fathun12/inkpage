"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = {
  src: string;
  className?: string;
  style?: CSSProperties;
  // The first thing on the page: the file is fetched at once and starts without waiting for the script.
  eager?: boolean;
  // Near the screen, fetch the whole file (not only its first frame), so it starts without a stall.
  // It still plays only while it can be seen.
  buffer?: boolean;
  // True = fetch and play nothing yet (a hero slide whose turn is far away). Once false, it stays open.
  wait?: boolean;
};

const REDUCED = "(prefers-reduced-motion: reduce)";
// The file (only its first frame) is fetched this far before the video reaches the screen: top and bottom, left and right.
const FETCH_MARGIN = "1200px 600px";
// The video starts to play this far before it reaches the screen.
const PLAY_MARGIN = "200px";
// A video that is only near the screen waits until the page has loaded and been quiet this long (ms),
// so it does not compete with the first paint. A video that can be seen does not wait.
const IDLE_MS = 2000;

// A silent video that loops. It costs nothing while nobody can see it:
// far away it downloads nothing, near the screen it only fetches its first frame,
// and it plays only while it is on (or about to be on) the screen. Leaving the screen or the tab pauses it.
// A row or the hero can hide its tiles behind its own edge: put data-lazy-zone on that row, and the whole row
// prepares its first frames together, while each tile still plays only when it can be seen.
export function LazyVideo({ src, className, style, eager = false, buffer = false, wait = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [shown, setShown] = useState(false);
  // Opens the first time wait is false and then stays open, so the video is not lost while its slide slides away.
  const [open, setOpen] = useState(!wait);
  if (!wait && !open) setOpen(true);
  const [idle, setIdle] = useState(false);
  const load = (eager || (near && (idle || shown))) && open;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const zone = el.closest("[data-lazy-zone]") ?? el;

    if (typeof IntersectionObserver === "undefined") {
      const id = window.setTimeout(() => {
        setNear(true);
        setShown(true);
      }, 0);
      return () => window.clearTimeout(id);
    }

    const fetchWatch = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          fetchWatch.disconnect();
        }
      },
      { rootMargin: FETCH_MARGIN },
    );
    const playWatch = new IntersectionObserver(
      (entries) => setShown(entries[entries.length - 1].isIntersecting),
      { rootMargin: PLAY_MARGIN },
    );
    fetchWatch.observe(zone);
    playWatch.observe(el);
    return () => {
      fetchWatch.disconnect();
      playWatch.disconnect();
    };
  }, []);

  useEffect(() => {
    if (eager) return;
    let id = 0;
    const arm = () => {
      id = window.setTimeout(() => setIdle(true), IDLE_MS);
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", arm);
    };
  }, [eager]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !load) return;
    // With "reduce motion" the video stays on its first frame.
    const still = window.matchMedia(REDUCED).matches;
    const sync = () => {
      if (shown && !still && !document.hidden) el.play().catch(() => {});
      else el.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [shown, load]);

  return (
    <video
      ref={ref}
      src={load ? src : undefined}
      autoPlay={eager}
      muted
      loop
      playsInline
      preload={load ? (eager || buffer ? "auto" : "metadata") : "none"}
      aria-hidden
      className={className}
      style={style}
    />
  );
}