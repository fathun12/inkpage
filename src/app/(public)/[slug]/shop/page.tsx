import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopLinks } from "@/components/shop/ShopLinks";
import { ShopProducts, ShopTitle } from "@/components/shop/ShopPageContent";
import { ShopBanner } from "@/components/shop/ShopBanner";
import { ShopFeatured, ShopMediaLink, ShopNewIn } from "@/components/shop/ShopSections";
import { ShopSitePage } from "@/components/shop/ShopSitePage";
import { ShopGallerySection, ShopSecondSite, ShopVisitSection } from "@/components/shop/ShopExtra";
import { readSite } from "@/config/site-content";
import { sitePageContent } from "@/config/site-page-text";
import { readSiteStyle } from "@/config/site-style";
import { routes } from "@/config/site";
import { getProfileByUsername } from "@/features/profile/queries";
import { getPublicShop, legalLinks } from "@/features/shop/public";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) return { title: "Not found" };
  const { settings } = await getPublicShop(profile.id);
  return { title: `${settings.home_title ?? "Shop"} · ${profile.display_name}` };
}

export default async function ShopPage({ params }: Props) {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) notFound();

  const { settings, products } = await getPublicShop(profile.id);
  const site = readSite(profile.site);
  const style = readSiteStyle(profile.site_style);

  return (
    <>
      {site.shopPage.siteMedia && !style.shopPage.sections.site.hidden && (
        <ShopSitePage
          url={site.shopPage.siteMedia}
          height={style.shopPage.siteHeight}
          crop={style.shopPage.siteCrop}
          content={sitePageContent(site.shopPage)}
          look={style.shopPage.siteText}
          seconds={style.heroSeconds}
          autoplay={style.motion !== "off"}
        />
      )}
      {site.shopPage.banners.length > 0 && !style.shopPage.sections.banner.hidden && (
        <ShopBanner
          slides={site.shopPage.banners}
          width={style.shopPage.widths.banner}
          height={style.shopPage.bannerHeight}
          crop={style.shopPage.bannerCrop}
          seconds={style.heroSeconds}
          autoplay={style.motion !== "off"}
        />
      )}
      <ShopNewIn
        products={products}
        open={settings.is_open}
        base={routes.section(profile.username, "shop")}
        style={style.shopPage}
        text={site.shopPage}
        catalogLabel={site.shopPage.catalogLabel ?? "Catalog"}
        seconds={style.heroSeconds}
      />
      <ShopFeatured
        products={products}
        open={settings.is_open}
        base={routes.section(profile.username, "shop")}
        style={style.shopPage}
        text={site.shopPage}
        catalogLabel={site.shopPage.catalogLabel ?? "Catalog"}
      />
      <ShopGallerySection
        site={site}
        style={style.shopPage}
        seconds={style.gallerySeconds}
        autoplay={style.motion !== "off"}
      />
      <ShopTitle
        title={settings.home_title ?? "Shop"}
        intro={
          settings.is_open ? (site.shopPage.productsIntro ?? site.shopHomeIntro) : "The shop is closed right now."
        }
        style={style.shopPage}
      />
      <ShopProducts
        products={products}
        open={settings.is_open}
        base={routes.section(profile.username, "shop")}
        catalogLabel={site.shopPage.catalogLabel ?? "Catalog"}
        style={style.shopPage}
      />
      <ShopMediaLink
        base={routes.section(profile.username, "shop")}
        style={style.shopPage}
        text={site.shopPage}
        catalogLabel={site.shopPage.catalogLabel ?? "Catalog"}
      />
      <ShopVisitSection site={site} style={style.shopPage} seconds={style.heroSeconds} />
      <div className="mx-auto max-w-5xl px-5 pb-24 sm:px-8">
        <ShopLinks links={legalLinks(settings, routes.profile(profile.username))} email={settings.contact_email} />
      </div>
      <ShopSecondSite site={site} style={style.shopPage} />
    </>
  );
}