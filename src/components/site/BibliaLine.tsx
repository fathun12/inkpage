"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { BibliaBook } from "@/types/biblia";
import { BibliaCard } from "./BibliaGrid";
import { MediaSlider } from "./MediaSlider";
import { Reveal } from "./Reveal";

// How many books the row holds. Six show at a time on a wide screen, the rest slide in.
const SHOWN = 12;

// One random number per page load, made in the browser only. The server and the first paint use 0 (no shuffle),
// so the server and the browser never disagree.
let seed = 0;
function getSeed() {
  if (seed === 0) seed = Math.floor(Math.random() * 2147483646) + 1;
  return seed;
}
const getServerSeed = () => 0;
const subscribe = () => () => {};

// A small seeded random generator, so one seed always gives the same order inside one page load.
function random(from: number) {
  let a = from;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(books: BibliaBook[], from: number): BibliaBook[] {
  if (from === 0) return books.slice(0, SHOWN);
  const next = random(from);
  const pool = [...books];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, SHOWN);
}

// Covers across the screen: 2 on a phone, 3, 4, and 6 on a wide screen (gap 0.75rem).
const tile =
  "w-[calc((100%-0.75rem)/2)] shrink-0 pt-1 sm:w-[calc((100%-1.5rem)/3)] md:w-[calc((100%-2.25rem)/4)] xl:w-[calc((100%-3.75rem)/6)]";

// Full width One row: 12 books chosen at random on each page load, edge to edge, sliding by itself.
// bleed = edge to edge (Full width). bleed={false} = inside its box (Centered and Wide).
export function BibliaLine({
  books,
  seconds,
  bleed = true,
}: {
  books: BibliaBook[];
  seconds: number;
  bleed?: boolean;
}) {
  const from = useSyncExternalStore(subscribe, getSeed, getServerSeed);
  const shown = useMemo(() => pick(books, from), [books, from]);
  return (
    <MediaSlider count={shown.length} seconds={seconds} bleed={bleed} hideWhenFits gap="gap-3">
      {shown.map((book) => (
        <li key={book.slug} className={tile}>
          <Reveal variant="still">
            <BibliaCard book={book} />
          </Reveal>
        </li>
      ))}
    </MediaSlider>
  );
}