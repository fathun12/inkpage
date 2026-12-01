// Settings of the Shop page (/shop) in the Customize studio, page "Shop". Plain data: no database and no React here.
// Stored in profiles.site_style under "shopPage". The reader never throws.

import { readChoice, sectionSpace, sectionSurfaces, type SectionSetting } from "@/config/layout";

export const shopSectionIds = [
  "bar",
  "site",
  "banner",
  "newin",
  "featured",
  "gallery",
  "products",
  "medialink",
  "visit",
  "site2",
] as const;
export type ShopSectionId = (typeof shopSectionIds)[number];

export const shopSectionLabels: Record<ShopSectionId, string> = {
  bar: "News bar",
  site: "Site-page",
  banner: "Banner",
  newin: "New In",
  featured: "Featured products",
  gallery: "Gallery",
  products: "Products",
  medialink: "Media link",
  visit: "Visit website",
  site2: "Second site-page",
};

// The sections that exist on the page so far (they show in Customize). Each next step of Phase 60 adds its own.
export const shopSectionsBuilt: readonly ShopSectionId[] = ["products"];
// The ones that have the Width setting.
export const shopWidthLive: readonly ShopSectionId[] = ["products"];

// Centered keeps the page margins of the whole website. Wide is wider (about 74 percent of a big screen) but still
// leaves space at both sides. Full width goes edge to edge with only a small space at the sides.
export const shopWidths = ["centered", "wide", "full"] as const;
export type ShopWidth = (typeof shopWidths)[number];

export const shopWidthLabels: Record<ShopWidth, string> = {
  centered: "Centered",
  wide: "Wide",
  full: "Full width",
};

export const shopWidthHints: Record<ShopWidth, string> = {
  centered: "Inside the page margins (the original).",
  wide: "Wider than Centered, with some space left at both sides.",
  full: "Edge to edge, with only a small space at the sides.",
};

export const shopWidthClass: Record<ShopWidth, string> = {
  centered: "mx-auto max-w-5xl px-5 sm:px-8",
  wide: "mx-auto max-w-[max(72rem,74vw)] px-5 sm:px-8",
  full: "px-5 sm:px-8",
};

// Columns of the product grid for each width.
export const shopGridCols: Record<ShopWidth, string> = {
  centered: "sm:grid-cols-2 lg:grid-cols-3",
  wide: "sm:grid-cols-2 lg:grid-cols-4",
  full: "sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5",
};

export type ShopPageStyle = {
  sections: Record<ShopSectionId, SectionSetting>;
  widths: Record<ShopSectionId, ShopWidth>;
};

const none = (): SectionSetting => ({ hidden: false, top: 0, bottom: 0, surface: "page", line: false });

export const shopPageDefaults: ShopPageStyle = {
  sections: {
    bar: none(),
    site: none(),
    banner: none(),
    newin: none(),
    featured: none(),
    gallery: none(),
    products: none(),
    medialink: none(),
    visit: none(),
    site2: none(),
  },
  widths: {
    bar: "full",
    site: "full",
    banner: "wide",
    newin: "wide",
    featured: "wide",
    gallery: "wide",
    products: "centered",
    medialink: "wide",
    visit: "centered",
    site2: "full",
  },
};

function obj(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function space(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  const n = Math.min(sectionSpace.max, Math.max(sectionSpace.min, value));
  return Math.round(n / sectionSpace.step) * sectionSpace.step;
}

// Safe reader: missing or dirty data gives the default. Never throws.
export function readShopPage(raw: unknown): ShopPageStyle {
  const r = obj(raw);
  const s = obj(r.sections);
  const w = obj(r.widths);
  const sections = {} as Record<ShopSectionId, SectionSetting>;
  const widths = {} as Record<ShopSectionId, ShopWidth>;
  for (const id of shopSectionIds) {
    const o = obj(s[id]);
    sections[id] = {
      hidden: o.hidden === true,
      top: space(o.top),
      bottom: space(o.bottom),
      surface: readChoice(o.surface, sectionSurfaces, "page"),
      line: o.line === true,
    };
    widths[id] = readChoice(w[id], shopWidths, shopPageDefaults.widths[id]);
  }
  return { sections, widths };
}