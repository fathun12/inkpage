import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GalleryPage } from "@/components/site/GalleryPage";
import { cleanUrl } from "@/config/seo";
import { readSite } from "@/config/site-content";
import { readSiteStyle } from "@/config/site-style";
import { getProfileByUsername } from "@/features/profile/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) return { title: "Not found" };
  const name = readSite(profile.site).galleryPage.title ?? "Gallery";
  const canonical = cleanUrl(profile.username, "/gallery");
  return {
    title: `${name} \u00b7 ${profile.display_name}`,
    alternates: canonical ? { canonical } : undefined,
  };
}

// The Gallery page. Without photos it does not exist (and is not in the menu).
export default async function GalleryRoute({ params }: Props) {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) notFound();

  const site = readSite(profile.site);
  const style = readSiteStyle(profile.site_style);
  if (site.galleryPage.photos.length === 0) notFound();

  return (
    <GalleryPage
      title={site.galleryPage.title ?? "Gallery"}
      intro={site.galleryPage.intro}
      photos={site.galleryPage.photos}
      width={style.galleryPage.width}
      layout={style.galleryPage.layout}
    />
  );
}