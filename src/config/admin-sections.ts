// The sections of the Home tab and of the Shop page tab of Pages. Each one is a branch of the admin menu (?tab=<tab>&s=<id>).
// The title MUST be the same as the title of the Section in components/admin/PagesForm.tsx and ShopPageForm.tsx.
import type { AdminIconName } from "@/config/admin-menu";
import { routes } from "@/config/site";

export type SectionTab = "home" | "shop";
// label = a shorter name for the menu (empty = the title).
export type PageSection = { id: string; title: string; label?: string; icon: AdminIconName };

export const homeSections: PageSection[] = [
  { id: "news", title: "News bar", icon: "file" },
  { id: "intro", title: "Intro", icon: "pen" },
  { id: "hero", title: "Hero", icon: "image" },
  { id: "header-bg", title: "Header background", icon: "layout" },
  { id: "titles", title: "Section titles", icon: "edit" },
  { id: "biblia", title: "Biblia", icon: "folder" },
  { id: "designs", title: "Design projects", icon: "palette" },
  { id: "github", title: "GitHub", icon: "link" },
  { id: "visit", title: "Visit website", icon: "external" },
  { id: "music", title: "Music", icon: "sliders" },
  { id: "link-list", title: "Link list", icon: "layers" },
  { id: "gallery", title: "Gallery", icon: "card" },
];

export const shopSections: PageSection[] = [
  { id: "news", title: "News bar", icon: "file" },
  { id: "site-page", title: "Site-page", icon: "image" },
  { id: "site-text", title: "Site-page text and buttons", label: "Site-page text", icon: "pen" },
  { id: "banner", title: "Banner", icon: "layers" },
  { id: "gallery", title: "Gallery", icon: "card" },
  { id: "site-page-2", title: "Second site-page", icon: "layout" },
  { id: "featured", title: "Featured products", icon: "box" },
  { id: "media-link", title: "Media link", icon: "link" },
  { id: "titles", title: "Section titles", icon: "edit" },
];

const byTab: Record<SectionTab, PageSection[]> = { home: homeSections, shop: shopSections };

export function isSectionTab(tab: string): tab is SectionTab {
  return tab === "home" || tab === "shop";
}

export function resolveSection(tab: SectionTab, raw: string | null | undefined): string {
  const list = byTab[tab];
  return list.some((s) => s.id === raw) ? (raw as string) : list[0].id;
}

// The id of a Section by its title (null = not a known Section, so it is always shown).
export function sectionIdOf(tab: SectionTab, title: string): string | null {
  return byTab[tab].find((s) => s.title === title)?.id ?? null;
}

export function sectionHref(tab: SectionTab, id: string): string {
  return `${routes.pages}?tab=${tab}&s=${id}`;
}