"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "@/styles/shop-page.css";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { useSlider } from "@/components/site/useSlider";
import { shopWidthClass, type ShopWidth } from "@/config/shop-page-style";
import { storageImage } from "@/lib/image-srcset";
import { mediaKind } from "@/lib/site-view";

export type BannerSlide = {
  media: string;
  title: string | null;
  text: string | null;
  label: string | null;
  url: string | null;
};

type Props = { slides: BannerSlide[]; width: ShopWidth; height: number; crop?: number; seconds: number; autoplay: boolean };

const arrow =
  "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center bg-white text-lg text-black transition-opacity duration-(--dur-base) hover:opacity-80";

// The banner of the Shop page: full media slides that move by themselves (same model as the other sliders).
// Centered and Wide keep a space at both sides; Full goes edge to edge. It slides in from the left once.
export function ShopBanner({ slides, width, height, crop = 50, seconds, autoplay }: Props) {
  const { track, go, onPointerDown, onClickCapture, pause, resume } = useSlider<HTMLUListElement>(
    autoplay ? slides.length : 1,
    seconds,
  );
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Slides waiting behind the edge are lazy photos that the browser does not start (they are clipped), so they
    // would show black while sliding in. Near the screen they are switched to eager, so they are ready.
    const startSlides = () => {
      for (const img of el.querySelectorAll("img")) {
        if (img.loading === "lazy") img.loading = "eager";
      }
    };
    if (typeof IntersectionObserver === "undefined") {
      startSlides();
      el.dataset.in = "";
      return;
    }
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        startSlides();
        near.disconnect();
      },
      { rootMargin: "1200px 0px" },
    );
    const watch = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.in = "";
          watch.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    near.observe(el);
    watch.observe(el);
    return () => {
      near.disconnect();
      watch.disconnect();
    };
  }, []);

  if (slides.length === 0) return null;
  const box = width === "full" ? "" : shopWidthClass[width];

  return (
    <section
      ref={root}
      aria-label="Banner"
      className={`shop-banner relative ${box}`}
      onPointerEnter={pause}
      onPointerLeave={resume}
    >
      <div className="relative overflow-hidden site-black">
        <ul
          ref={track}
          data-lazy-zone
          onPointerDown={onPointerDown}
          onClickCapture={onClickCapture}
          className="flex touch-pan-y select-none list-none overflow-hidden"
          style={{ height: `${height}rem`, maxHeight: "85svh", "--crop": `${crop}%` } as CSSProperties}
        >
          {slides.map((s, i) => {
            const words = Boolean(s.title || s.text || (s.label && s.url));
            const fit = "absolute inset-0 size-full object-cover [object-position:50%_var(--crop)]";
            return (
              <li key={s.media} className="relative h-full flex-[0_0_100%] overflow-hidden">
                {mediaKind(s.media) === "video" ? (
                  <LazyVideo src={s.media} eager={i === 0} className={fit} />
                ) : (
                  <Img
                    src={s.media}
                    {...storageImage(s.media, width === "full" ? "100vw" : "(min-width: 80rem) 72rem, 100vw")}
                    loading={i === 0 ? "eager" : "lazy"}
                    draggable={false}
                    className={fit}
                  />
                )}
                {words && <span aria-hidden className="absolute inset-0 bg-black/25" />}
                {words && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-end gap-3 p-6 text-white sm:p-10">
                    {s.title && <h2 className="max-w-3xl font-display text-3xl leading-tight sm:text-5xl">{s.title}</h2>}
                    {s.text && <p className="max-w-md text-sm sm:text-base">{s.text}</p>}
                    {s.label && s.url && (
                      <a
                        href={s.url}
                        className="pointer-events-auto mt-1 w-fit bg-white px-5 py-2.5 text-sm font-medium text-black transition-opacity duration-(--dur-base) hover:opacity-80"
                      >
                        {s.label}
                      </a>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {slides.length > 1 && (
          <>
            <button type="button" aria-label="Previous slide" onClick={() => go(-1)} className={`${arrow} left-3`}>
              ‹
            </button>
            <button type="button" aria-label="Next slide" onClick={() => go(1)} className={`${arrow} right-3`}>
              ›
            </button>
          </>
        )}
      </div>
    </section>
  );
}