import { HomeVisit } from "@/components/site/HomeVisit";
import { SectionBox } from "@/components/site/SectionBox";
import type { ShopPageStyle } from "@/config/shop-page-style";
import type { SiteSettings } from "@/config/site-content";
import { mediaKind } from "@/lib/site-view";
import { ShopGallery } from "./ShopGallery";
import { ShopSitePage } from "./ShopSitePage";

type Common = { site: SiteSettings; style: ShopPageStyle };

// Gallery of the Shop page (pictures and GIFs; a video is skipped).
export function ShopGallerySection({ site, style, seconds, autoplay }: Common & { seconds: number; autoplay: boolean }) {
  const setting = style.sections.gallery;
  const images = site.shopPage.gallery.filter((url) => mediaKind(url) !== "video");
  if (setting.hidden || images.length === 0) return null;
  return (
    <SectionBox setting={setting}>
      <ShopGallery
        images={images}
        ratio={style.galleryRatio}
        crop={style.galleryCrop}
        width={style.widths.gallery}
        seconds={seconds}
        autoplay={autoplay}
      />
    </SectionBox>
  );
}

// Visit website of the Shop page: the sites of Home, but its own look (Customize, page Shop, Visit website).
export function ShopVisitSection({ site, style, seconds }: Common & { seconds: number }) {
  const setting = style.sections.visit;
  if (setting.hidden || site.visits.length === 0) return null;
  return (
    <SectionBox setting={setting}>
      <HomeVisit
        items={site.visits}
        title={site.visitTitle ?? "Visit website"}
        intro={site.shopPage.visitIntro}
        seconds={seconds}
        mode={style.visitMode}
        view={style.visitView}
        wideView={style.visitWideView}
        size={style.visitSize}
        titleAlign={style.visitTitleAlign}
        titleFont={style.visitTitleFont}
        titleSize={style.visitTitleSize}
        introFont={style.visitIntroFont}
        introSize={style.visitIntroSize}
      />
    </SectionBox>
  );
}

// The second site-page, right above the footer. It does not fall in and the header ignores it.
export function ShopSecondSite({ site, style }: Common) {
  const url = site.shopPage.siteMedia2;
  if (style.sections.site2.hidden || !url) return null;
  return <ShopSitePage url={url} height={style.site2Height} crop={style.site2Crop} fall={false} />;
}