import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { MusicPlayer } from "@/components/site/MusicPlayer";
import { SiteNewsBar } from "@/components/site/SiteNewsBar";
import { FooterCurtain } from "@/components/site/footer/FooterCurtain";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteFrame } from "@/components/site/SiteFrame";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { ViewBeacon } from "@/components/ui/ViewBeacon";
import { readFonts } from "@/config/font-choices";
import { hasShopBar, readSite } from "@/config/site-content";
import { readSiteStyle } from "@/config/site-style";
import { routes } from "@/config/site";
import { getPublicArticles } from "@/features/articles/queries";
import { getPublicBlocks } from "@/features/blocks/queries";
import { getProfileByUsername } from "@/features/profile/queries";
import { getPublicShop } from "@/features/shop/public";
import { musicEmbed } from "@/lib/music";
import { withGalleryNav } from "@/lib/gallery-nav";
import { buildNav, homeCountdown, shopBar, socialsOf } from "@/lib/site-view";

type Props = { children: ReactNode; params: Promise<{ slug: string }> };

// Shared by Home, Projects, Writing and About: news bar, menu and footer.
export default async function SiteLayout({ children, params }: Props) {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) notFound();

  const site = readSite(profile.site);
  const style = readSiteStyle(profile.site_style);
  const base = routes.profile(profile.username);
  const music = musicEmbed(site.musicUrl);
  const [blocks, shop, articles] = await Promise.all([
    getPublicBlocks(profile.id),
    getPublicShop(profile.id),
    getPublicArticles(profile.id),
  ]);
  const nav = withGalleryNav(
    buildNav(base, site, { label: shop.settings.home_title ?? "Shop" }, articles.length > 0),
    base,
    site,
  );
  // The same countdown as the Home section: the nearest one that has not come yet. The bars hide it by themselves once the time has come.
  const timer = homeCountdown(blocks);
  const countdown = timer && timer.data.target ? { title: timer.title, target: timer.data.target } : null;

  return (
    <SiteFrame fonts={readFonts(profile)} style={style}>
      <SiteNewsBar
        home={base}
        main={{
          items: site.news,
          seconds: style.heroSeconds,
          autoplay: style.motion !== "off",
          showClock: site.showClock,
          countdown,
          layout: style.topBar,
        }}
        shop={
          style.shopPage.sections.bar.hidden
            ? false
            : hasShopBar(site)
              ? {
                  ...shopBar(site),
                  seconds: style.heroSeconds,
                  autoplay: style.motion !== "off",
                  layout: style.shopPage.bar,
                }
              : null
        }
      />
      <SiteHeader tabs={style.topBar.tabs} bg={style.headerBg} bgMedia={site.headerMedia}
        brand={profile.username}
        home={base}
        items={nav}
        shopOverlay={Boolean(site.shopPage.siteMedia) && !style.shopPage.sections.site.hidden}
      />
      <FooterCurtain
        settings={style.footer.curtain}
        footer={
          <SiteFooter
            brand={profile.username}
            name={profile.display_name}
            bio={profile.bio}
            note={site.footerNote}
            socials={socialsOf(blocks)}
            contactEmail={site.contactEmail}
            whatsapp={site.whatsapp}
            nav={nav}
            layout={style.footer}
            media={site.footerMedia}
            news={{
              items: site.news,
              seconds: style.heroSeconds,
              autoplay: style.motion !== "off",
              showClock: site.showClock,
              countdown,
            }}
          />
        }
      >
        {children}
      </FooterCurtain>
      {style.smoothScroll === "on" && <SmoothScroll />}
      {music && <MusicPlayer embed={music} />}
      <ViewBeacon endpoint={routes.track} username={profile.username} />
    </SiteFrame>
  );
}