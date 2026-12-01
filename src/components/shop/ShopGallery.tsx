"use client";

import { useEffect, useState } from "react";
import { Img } from "@/components/ui/Img";
import { shopGalleryAspect, shopWidthClass, type ShopGalleryRatio, type ShopWidth } from "@/config/shop-page-style";

type Props = {
  images: string[];
  ratio: ShopGalleryRatio;
  crop: number;
  width: ShopWidth;
  seconds: number;
  autoplay: boolean;
};

// The gallery of the Shop page: a wide frame whose photos change with a fade. Crop decides which part of a photo shows.
export function ShopGallery({ images, ratio, crop, width, seconds, autoplay }: Props) {
  const [active, setActive] = useState(0);
  const count = images.length;

  useEffect(() => {
    if (!autoplay || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), seconds * 1000);
    return () => window.clearInterval(id);
  }, [autoplay, count, seconds]);

  if (count === 0) return null;
  const at = active % count;
  const box = width === "full" ? "" : shopWidthClass[width];

  return (
    <section aria-label="Gallery" className={`${box} site-pt site-pb`}>
      <div
        className="relative min-h-44 w-full overflow-hidden site-black"
        style={{ aspectRatio: shopGalleryAspect[ratio] }}
      >
        {images.map((src, i) => (
          <Img
            key={`${src}-${i}`}
            src={src}
            loading={i === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 size-full object-cover transition-opacity duration-[1400ms] ease-out ${
              i === at ? "opacity-100" : "opacity-0"
            }`}
            style={{ objectPosition: `50% ${crop}%` }}
          />
        ))}
        {count > 1 && (
          <div aria-hidden className="absolute bottom-4 right-5 z-10 flex gap-1.5">
            {images.map((src, i) => (
              <span key={`${src}-${i}`} data-active={i === at ? "" : undefined} className="site-dot" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}