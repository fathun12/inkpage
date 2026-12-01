import "@/styles/shop-page.css";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { mediaKind } from "@/lib/site-view";

// A site-page of the Shop page: one media (picture, GIF or video) edge to edge.
// Height 0 = Auto: the strip has the shape of the media itself. Otherwise the height is in rem and the media is cropped.
// fall = the first site-page, at the top, which falls in (the second one, above the footer, does not).
export function ShopSitePage({ url, height, fall = true }: { url: string; height: number; fall?: boolean }) {
  const auto = height === 0;
  const fit = auto ? "block h-auto w-full" : "block size-full object-cover";
  return (
    <section
      aria-label={fall ? "Shop news" : "Shop news, second"}
      data-lazy-zone
      className={`${fall ? "shop-site " : ""}relative w-full overflow-hidden site-black`}
      style={auto ? undefined : { height: `${height}rem` }}
    >
      {mediaKind(url) === "video" ? (
        <LazyVideo src={url} eager={fall} className={fit} />
      ) : (
        <Img src={url} loading={fall ? "eager" : "lazy"} className={fit} />
      )}
    </section>
  );
}