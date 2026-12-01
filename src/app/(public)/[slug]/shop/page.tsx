import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopLinks } from "@/components/shop/ShopLinks";
import { ShopProducts } from "@/components/shop/ShopPageContent";
import { ShopSitePage } from "@/components/shop/ShopSitePage";
import { PageIntro } from "@/components/site/PageIntro";
import { VisitCards } from "@/components/site/VisitCards";
import { readSite } from "@/config/site-content";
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
        <ShopSitePage url={site.shopPage.siteMedia} height={style.shopPage.siteHeight} />
      )}
      <PageIntro
        title={settings.home_title ?? "Shop"}
        intro={settings.is_open ? site.shopPage.productsIntro : "The shop is closed right now."}
      />
      <ShopProducts
        products={products}
        open={settings.is_open}
        base={routes.section(profile.username, "shop")}
        catalogLabel={site.shopPage.catalogLabel ?? "Catalog"}
        style={style.shopPage}
      />
      <VisitCards items={site.visits} title={site.visitTitle ?? "Visit website"} />
      <div className="mx-auto max-w-5xl px-5 pb-24 sm:px-8">
        <ShopLinks links={legalLinks(settings, routes.profile(profile.username))} email={settings.contact_email} />
      </div>
    </>
  );
}