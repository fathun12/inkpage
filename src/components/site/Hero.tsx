"use client";

import { useEffect, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { creditOf, mediaKind } from "@/lib/site-view";
import { Credit } from "./Credit";

type Props = {
  slides: string[];
  name: string;
  caption: string | null;
  seconds: number;
  autoplay: boolean;
  gray: boolean;
  credits?: Record<string, string>;
  // Drawn over the media (the Home intro).
  children?: ReactNode;
};

const stillOnStorage = /(\/storage\/v1\/object\/public\/media\/|^https:\/\/media\.mfniam\.com\/).+\.(webp|jpe?g|png)$/i;
const phoneWidths = [828, 1200];

// A lighter copy (made by Vercel, quality 90) is used only when the screen really needs few pixels.
// `sizes` is the width the picture is DRAWN at, not the screen width: object-cover in a full-height box
// enlarges a wide picture on a tall phone screen (about 1.9 x the height), so phones pick the original.
function responsive(src: string): { srcSet?: string; sizes?: string } {
  if (!stillOnStorage.test(src)) return {};
  const url = encodeURIComponent(src);
  const lighter = phoneWidths.map((w) => `/_next/image?url=${url}&w=${w}&q=90 ${w}w`);
  // The full size copy: w=3840 is wider than the file, so Vercel keeps every pixel and only re-encodes it at quality 70.
  const full = `/_next/image?url=${url}&w=3840&q=70 2560w`;
  return { srcSet: [...lighter, full].join(", "), sizes: "max(100vw, calc(100vh * 1.9))" };
}

// Full width media (video, GIF or photo) that can slide, with one small caption.
export function Hero({ slides, name, caption, seconds, autoplay, gray, credits = {}, children }: Props) {
  const [index, setIndex] = useState(0);
  const [warm, setWarm] = useState(false);

  // After the first slide has had its time, the NEXT slide may start to download. Not before: it must not slow the first one.
  useEffect(() => {
    const id = window.setTimeout(() => setWarm(true), 4000);
    return () => window.clearTimeout(id);
  }, []);
  const count = slides.length;

  useEffect(() => {
    if (!autoplay || count < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), seconds * 1000);
    return () => window.clearInterval(id);
  }, [autoplay, count, seconds]);

  // Starts downloading the first photo together with the page, before the browser reaches the picture itself.
  // Same address, copies and sizes as the picture below, so the browser downloads it only once.
  const first = slides[0];
  if (first && mediaKind(first) !== "video") {
    const copies = responsive(first);
    preload(first, { as: "image", fetchPriority: "high", imageSrcSet: copies.srcSet, imageSizes: copies.sizes });
  }

  const at = count > 0 ? index % count : 0;
  const media = `site-hero-media absolute inset-0 size-full object-cover ${gray ? "grayscale" : ""}`;

  return (
    <section
      id="top"
      data-lazy-zone
      className="site-hero relative h-[var(--site-vh,100svh)] min-h-[28rem] w-full overflow-hidden site-black"
    >
      {count > 0 && (
        <div className="site-hero-track" style={{ transform: `translateX(-${at * 100}%)` }}>
          {slides.map((src, i) => (
            <div key={src} className="site-hero-slide">
              {mediaKind(src) === "video" ? (
                <LazyVideo
                  src={src}
                  eager={i === 0}
                  wait={i !== at && !(warm && i === (at + 1) % count)}
                  className={media}
                />
              ) : (
                <Img
                  src={src}
                  {...responsive(src)}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  className={media}
                />
              )}
              <Credit text={creditOf(credits, src)} />
            </div>
          ))}
        </div>
      )}
      <div aria-hidden className="site-hero-shade" />
      {children}
      <div className="site-hero-caption absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 px-5 pb-8 text-center">
        <h1 className="font-display text-base font-medium">{name}</h1>
        {caption && <p className="max-w-md whitespace-pre-line text-sm opacity-80">{caption}</p>}
      </div>
      {count > 1 && (
        <div className="absolute bottom-9 right-5 z-10 flex">
          {slides.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className="px-1 py-3"
            >
              <span data-active={i === at ? "" : undefined} className="site-dot" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}