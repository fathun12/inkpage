// The tree of the admin menu (Branched Menu). Plain data: no React and no database here.
import {
  homeSections,
  resolveSection,
  sectionHref,
  shopSections,
  type PageSection,
  type SectionTab,
} from "@/config/admin-sections";
import { pagesTabLabels, resolveTab, tabHref, type PagesTab } from "@/config/item-data";
import { resolveShopTab, shopHref, shopTabLabels, type ShopTab } from "@/config/shop";
import { routes } from "@/config/site";

export type AdminIconName =
  | "overview" | "analytics" | "layout" | "folder" | "pen" | "file" | "image" | "card"
  | "footer" | "bag" | "link" | "edit" | "layers" | "box" | "receipt" | "sliders"
  | "palette" | "user" | "chevron" | "external" | "plus" | "eye" | "eye-off" | "pin" | "close"
  | "up" | "down";

export type MenuItem = {
  id: string;
  label: string;
  href: string;
  icon: AdminIconName;
  /** Address the item lives on (without the query). */
  path: string;
  /** true = only this exact address. Otherwise this address and everything under it. */
  exact?: boolean;
  /** For items that are a ?tab= of a screen. resolve() turns the raw query into a known tab. */
  tab?: { value: string; resolve: (raw: string | null) => string };
  /** For items that are a ?s= section of a tab (the Home and Shop page sections). */
  section?: { value: string; resolve: (raw: string | null) => string };
};

export type MenuGroup = { id: string; label: string; items: MenuItem[] };

// Shop page is its own group (its sections), so it is not in this list.
const pageOrder: PagesTab[] = ["projects", "writing", "articles", "gallery", "about", "footer"];

const pageIcons: Record<PagesTab, AdminIconName> = {
  home: "layout",
  projects: "folder",
  writing: "pen",
  articles: "file",
  gallery: "image",
  about: "card",
  footer: "footer",
  shop: "bag",
};

const shopOrder: ShopTab[] = ["products", "orders", "settings"];

const shopIcons: Record<ShopTab, AdminIconName> = {
  products: "box",
  orders: "receipt",
  settings: "sliders",
};

function sectionItems(tab: SectionTab, list: PageSection[]): MenuItem[] {
  return list.map((s) => ({
    id: `${tab}-${s.id}`,
    label: s.label ?? s.title,
    href: sectionHref(tab, s.id),
    icon: s.icon,
    path: routes.pages,
    tab: { value: tab, resolve: resolveTab },
    section: { value: s.id, resolve: (raw) => resolveSection(tab, raw) },
  }));
}

const pageItems: MenuItem[] = pageOrder.map((t) => ({
  id: `pages-${t}`,
  label: pagesTabLabels[t],
  href: tabHref(t),
  icon: pageIcons[t],
  path: routes.pages,
  tab: { value: t, resolve: resolveTab },
}));

const storeItems: MenuItem[] = shopOrder.map((t) => ({
  id: `shop-${t}`,
  label: shopTabLabels[t],
  href: shopHref(t),
  icon: shopIcons[t],
  path: routes.shop,
  tab: { value: t, resolve: resolveShopTab },
}));

export const adminMenu: MenuGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { id: "overview", label: "Overview", href: routes.admin, icon: "overview", path: routes.admin, exact: true },
      { id: "analytics", label: "Analytics", href: routes.analytics, icon: "analytics", path: routes.analytics },
    ],
  },
  { id: "home", label: "Home", items: sectionItems("home", homeSections) },
  { id: "shop-page", label: "Shop page", items: sectionItems("shop", shopSections) },
  { id: "pages", label: "Site pages", items: pageItems },
  {
    id: "content",
    label: "Content",
    items: [
      { id: "links", label: "Links", href: routes.links, icon: "link", path: routes.links },
      { id: "write", label: "Write", href: routes.write, icon: "edit", path: routes.write },
      { id: "series", label: "Series", href: routes.series, icon: "layers", path: routes.series },
    ],
  },
  { id: "shop", label: "Store", items: storeItems },
  {
    id: "setup",
    label: "Setup",
    items: [
      { id: "customize", label: "Customize", href: routes.customize, icon: "palette", path: routes.customize },
      { id: "profile", label: "Profile", href: routes.profileEdit, icon: "user", path: routes.profileEdit },
      { id: "look", label: "Appearance", href: routes.look, icon: "sliders", path: routes.look },
    ],
  },
];

// Is this item the one on screen? pathname is the address, tab and section are the raw ?tab= and ?s= values.
export function isItemActive(item: MenuItem, pathname: string, tab: string | null, section: string | null = null): boolean {
  const here = item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`);
  if (!here) return false;
  if (item.tab && item.tab.resolve(tab) !== item.tab.value) return false;
  if (item.section) return item.section.resolve(section) === item.section.value;
  return true;
}