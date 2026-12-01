// Settings of the Shop page (/shop) in the Customize studio, page "Shop". Plain data: no database and no React here.
// Stored in profiles.site_style under "shopPage". The reader never throws.

import {
  designIntroSizes,
  designModes,
  designTextFonts,
  designTitleAligns,
  designTitleSizes,
  layoutDefaults,
  readChoice,
  sectionSpace,
  sectionSurfaces,
  visitSizes,
  visitViews,
  visitWideViews,
  type DesignFont,
  type DesignIntroSize,
  type DesignMode,
  type DesignTitleAlign,
  type DesignTitleSize,
  type SectionSetting,
  type VisitSize,
  type VisitView,
  type VisitWideView,
} from "@/config/layout";
import { readTopBar, topBarDefaults, type TopBarStyle } from "@/config/topbar-style";
import { readSiteText, siteTextDefaults, type SiteTextStyle } from "@/config/site-page-text";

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

// The sections that exist on the page (they show in Customize, in page order).
export const shopSectionsBuilt: readonly ShopSectionId[] = [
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
];
// The ones that have the Width setting.
export const shopWidthLive: readonly ShopSectionId[] = ["banner", "newin", "featured", "gallery", "products", "medialink"];
// The upload slots of the six banner slides (Pages, Shop tab).
export const bannerSlots = ["banner0", "banner1", "banner2", "banner3", "banner4", "banner5"] as const;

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

// Photo height of the site-pages in rem. 0 = Auto (the shape of the media itself).
export const shopSiteHeight = { min: 0, max: 60, step: 2 } as const;
// Photo height of the banner in rem. No Auto: slides can have different shapes, so the height is fixed.
export const shopBannerHeight = { min: 12, max: 60, step: 2, fallback: 32 } as const;
// How many cards the New In row holds.
export const shopNewInCount = { min: 3, max: 10, step: 1, fallback: 6 } as const;

// The gallery frame: Wide or Ultra-wide.
export const shopGalleryRatios = ["wide", "ultra"] as const;
export type ShopGalleryRatio = (typeof shopGalleryRatios)[number];
export const shopGalleryRatioLabels: Record<ShopGalleryRatio, string> = { wide: "Wide", ultra: "Ultra-wide" };
export const shopGalleryRatioHints: Record<ShopGalleryRatio, string> = {
  wide: "21:9, a wide and low frame.",
  ultra: "32:9, very wide and low. The photos are cropped; move the crop to choose which part shows.",
};
export const shopGalleryAspect: Record<ShopGalleryRatio, string> = { wide: "21 / 9", ultra: "32 / 9" };

// The layouts of the Products section. Grid is the original look.
export const shopProductViews = ["grid", "line", "editorial"] as const;
export type ShopProductView = (typeof shopProductViews)[number];
export const shopProductViewLabels: Record<ShopProductView, string> = {
  grid: "Grid",
  line: "One row",
  editorial: "Editorial",
};
export const shopProductViewHints: Record<ShopProductView, string> = {
  grid: "Cards side by side. Rows decides how many rows show.",
  line: "Small square cards in one row, edge to edge (the Width is not used). It slides by itself every 3 seconds.",
  editorial: "Three cards per row with different sizes, in an uneven editorial rhythm. Rows decides how many rows show.",
};

export type ShopPageStyle = {
  sections: Record<ShopSectionId, SectionSetting>;
  widths: Record<ShopSectionId, ShopWidth>;
  // The news bar of the Shop page (same shape as the top bar of Home; its Countdown part is the event).
  bar: TopBarStyle;
  siteHeight: number;
  // Which part of the media stays visible when the height cuts it: 0 top, 50 middle, 100 bottom.
  siteCrop: number;
  // The look of the text and the buttons on the (first) site-page.
  siteText: SiteTextStyle;
  bannerHeight: number;
  bannerCrop: number;
  mediaLinkCrop: number;
  newInCount: number;
  galleryRatio: ShopGalleryRatio;
  galleryCrop: number;
  productsView: ShopProductView;
  productsRows: 1 | 2;
  // The title of the Products section ("Shop") and the text under it: the same choices as the Shop section of Home, kept apart.
  productsTitleAlign: DesignTitleAlign;
  productsTitleFont: DesignFont;
  productsTitleSize: DesignTitleSize;
  productsIntroFont: DesignFont;
  productsIntroSize: DesignIntroSize;
  site2Height: number;
  site2Crop: number;
  // Visit website: the same settings as the one of Home, kept apart.
  visitMode: DesignMode;
  visitView: VisitView;
  visitWideView: VisitWideView;
  visitSize: VisitSize;
  visitTitleAlign: DesignTitleAlign;
  visitTitleFont: DesignFont;
  visitTitleSize: DesignTitleSize;
  visitIntroFont: DesignFont;
  visitIntroSize: DesignIntroSize;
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
  // Edge to edge, as the owner asked for the news bar of this page.
  bar: { ...topBarDefaults, order: [...topBarDefaults.order], show: { ...topBarDefaults.show }, mode: "full" },
  siteHeight: 0,
  siteCrop: 50,
  siteText: siteTextDefaults,
  bannerHeight: shopBannerHeight.fallback,
  bannerCrop: 50,
  mediaLinkCrop: 50,
  newInCount: shopNewInCount.fallback,
  galleryRatio: "wide",
  galleryCrop: 50,
  productsView: "grid",
  productsRows: 2,
  productsTitleAlign: layoutDefaults.shopTitleAlign,
  productsTitleFont: layoutDefaults.shopTitleFont,
  productsTitleSize: layoutDefaults.shopTitleSize,
  productsIntroFont: layoutDefaults.shopIntroFont,
  productsIntroSize: layoutDefaults.shopIntroSize,
  site2Height: 0,
  site2Crop: 50,
  visitMode: layoutDefaults.visitMode,
  visitView: layoutDefaults.visitView,
  visitWideView: layoutDefaults.visitWideView,
  visitSize: layoutDefaults.visitSize,
  visitTitleAlign: layoutDefaults.visitTitleAlign,
  visitTitleFont: layoutDefaults.visitTitleFont,
  visitTitleSize: layoutDefaults.visitTitleSize,
  visitIntroFont: layoutDefaults.visitIntroFont,
  visitIntroSize: layoutDefaults.visitIntroSize,
};

function obj(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function space(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  const n = Math.min(sectionSpace.max, Math.max(sectionSpace.min, value));
  return Math.round(n / sectionSpace.step) * sectionSpace.step;
}

function height(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  const n = Math.min(shopSiteHeight.max, Math.max(shopSiteHeight.min, value));
  return Math.round(n / shopSiteHeight.step) * shopSiteHeight.step;
}

function bannerHeightOf(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return shopBannerHeight.fallback;
  const n = Math.min(shopBannerHeight.max, Math.max(shopBannerHeight.min, value));
  return Math.round(n / shopBannerHeight.step) * shopBannerHeight.step;
}

function crop(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 50;
  return Math.round(Math.min(100, Math.max(0, value)) / 5) * 5;
}

// Safe reader: missing or dirty data gives the default. Never throws.
export function readShopPage(raw: unknown): ShopPageStyle {
  const r = obj(raw);
  const d = shopPageDefaults;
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
    widths[id] = readChoice(w[id], shopWidths, d.widths[id]);
  }
  const rawBar = obj(r.bar);
  const bar = readTopBar(rawBar);
  if (rawBar.mode === undefined) bar.mode = d.bar.mode;
  const rawCount =
    typeof r.newInCount === "number" && Number.isFinite(r.newInCount) ? Math.round(r.newInCount) : shopNewInCount.fallback;
  return {
    sections,
    widths,
    bar,
    siteHeight: height(r.siteHeight),
    siteCrop: crop(r.siteCrop),
    siteText: readSiteText(r.siteText),
    bannerHeight: bannerHeightOf(r.bannerHeight),
    bannerCrop: crop(r.bannerCrop),
    mediaLinkCrop: crop(r.mediaLinkCrop),
    newInCount: Math.min(shopNewInCount.max, Math.max(shopNewInCount.min, rawCount)),
    galleryRatio: readChoice(r.galleryRatio, shopGalleryRatios, d.galleryRatio),
    galleryCrop: crop(r.galleryCrop),
    productsView: readChoice(r.productsView, shopProductViews, d.productsView),
    productsRows: r.productsRows === 1 ? 1 : 2,
    productsTitleAlign: readChoice(r.productsTitleAlign, designTitleAligns, d.productsTitleAlign),
    productsTitleFont: readChoice(r.productsTitleFont, designTextFonts, d.productsTitleFont),
    productsTitleSize: readChoice(r.productsTitleSize, designTitleSizes, d.productsTitleSize),
    productsIntroFont: readChoice(r.productsIntroFont, designTextFonts, d.productsIntroFont),
    productsIntroSize: readChoice(r.productsIntroSize, designIntroSizes, d.productsIntroSize),
    site2Height: height(r.site2Height),
    site2Crop: crop(r.site2Crop),
    visitMode: readChoice(r.visitMode, designModes, d.visitMode),
    visitView: readChoice(r.visitView, visitViews, d.visitView),
    visitWideView: readChoice(r.visitWideView, visitWideViews, d.visitWideView),
    visitSize: readChoice(r.visitSize, visitSizes, d.visitSize),
    visitTitleAlign: readChoice(r.visitTitleAlign, designTitleAligns, d.visitTitleAlign),
    visitTitleFont: readChoice(r.visitTitleFont, designTextFonts, d.visitTitleFont),
    visitTitleSize: readChoice(r.visitTitleSize, designTitleSizes, d.visitTitleSize),
    visitIntroFont: readChoice(r.visitIntroFont, designTextFonts, d.visitIntroFont),
    visitIntroSize: readChoice(r.visitIntroSize, designIntroSizes, d.visitIntroSize),
  };
}

// The Pages form writes times in WIB (UTC+7), like every other schedule of the website.
export function wibToIso(value: string | null | undefined): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const ms = Date.parse(`${value}:00+07:00`);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

// The other way: a saved time as the text of a datetime-local box (in WIB).
export function isoToWib(iso: string | null | undefined): string {
  if (!iso) return "";
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? new Date(ms + 7 * 3600000).toISOString().slice(0, 16) : "";
}