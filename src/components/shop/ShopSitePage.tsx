import "@/styles/shop-page.css";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { mediaKind } from "@/lib/site-view";

// The site-page of the Shop page: one media (picture, GIF or video) edge to edge, at the top, under the news bar.
// Height 0 = Auto: the strip has the shape of the media itself. Otherwise the height is in rem and the media is cropped.
export function ShopSitePage({ url, height }: { url: string; height: number }) {
  const auto = height === 0;
  const fit = auto ? "block h-auto w-full" : "block size-full object-cover";
  return (
    <section
      aria-label="Shop news"
      data-lazy-zone
      className="shop-site relative w-full overflow-hidden site-black"
      style={auto ? undefined : { height: `${height}rem` }}
    >
      {mediaKind(url) === "video" ? (
        <LazyVideo src={url} eager className={fit} />
      ) : (
        <Img src={url} loading="eager" className={fit} />
      )}
    </section>
  );
}