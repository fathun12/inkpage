import "@/styles/shop-page.css";
import type { CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { mediaKind } from "@/lib/site-view";

// A site-page of the Shop page: one media (picture, GIF or video) edge to edge.
// Height 0 = Auto: the strip has the shape of the media itself. Otherwise the height is in rem and the media is cropped;
// crop (0 top, 50 middle, 100 bottom) chooses which part of the media stays visible.
// fall = the first site-page, at the top, which falls in (the second one, above the footer, does not).
// The first one sits in a wrapper (.shop-site) that carries a black tail above it while it falls, so no white gap
// opens between it and the news bar that falls a moment later.
export function ShopSitePage({
  url,
  height,
  crop = 50,
  fall = true,
}: {
  url: string;
  height: number;
  crop?: number;
  fall?: boolean;
}) {
  const auto = height === 0;
  const fit = auto ? "block h-auto w-full" : "block size-full object-cover [object-position:50%_var(--crop)]";
  const section = (
    <section
      aria-label={fall ? "Shop news" : "Shop news, second"}
      data-lazy-zone
      className="relative w-full overflow-hidden site-black"
      style={auto ? undefined : ({ height: `${height}rem`, "--crop": `${crop}%` } as CSSProperties)}
    >
      {mediaKind(url) === "video" ? (
        <LazyVideo src={url} eager={fall} className={fit} />
      ) : (
        <Img src={url} loading={fall ? "eager" : "lazy"} className={fit} />
      )}
    </section>
  );
  return fall ? <div className="shop-site relative">{section}</div> : section;
}