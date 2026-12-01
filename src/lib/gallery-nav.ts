import type { SiteSettings } from "@/config/site-content";

type NavItem = { label: string; href: string };

// Adds Gallery to the menu (before About, or at the end) once there is at least one photo.
export function withGalleryNav(nav: NavItem[], base: string, site: SiteSettings): NavItem[] {
  if (site.galleryPage.photos.length === 0) return nav;
  const item = { label: site.galleryPage.title ?? "Gallery", href: `${base}/gallery` };
  const at = nav.findIndex((n) => n.href.endsWith("/about"));
  return at < 0 ? [...nav, item] : [...nav.slice(0, at), item, ...nav.slice(at)];
}