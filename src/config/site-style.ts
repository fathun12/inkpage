// Look and motion settings of the public website (Customize studio). Plain data.
// Stored in profiles.site_style. readSiteStyle reads them and never throws.

import type { CSSProperties } from "react";
import { hexColor, luminance } from "@/config/background";
import { heroMotionDefaults, readHeroMotion, type HeroMotion } from "@/config/intro";
import {
  countdownViews,
  densityModes,
  designIntroSizes,
  designModes,
  designSizes,
  designTextFonts,
  designTitleAligns,
  designTitleSizes,
  designViews,
  designWideViews,
  showcaseSizes,
  showcaseViews,
  showcaseWideViews,
  stackRatios,
  writingSizes,
  writingViews,
  writingWideViews,
  articleViews,
  articleWideViews,
  articleLeadSteps,
  articleLeadMotions,
  articleLeadRolls,
  articleLeadSizes,
  articlePairTops,
  countdownWideViews,
  projectWideViews,
  bibliaModes,
  wideModes,
  bibliaViews,
  bibliaWideViews,
  githubViews,
  githubWideViews,
  linksViews,
  linksWideViews,
  visitViews,
  visitWideViews,
  visitSizes,
  shopViews,
  shopWideViews,
  rowArrives,
  layoutDefaults,
  projectSizes,
  projectViews,
  readChoice,
  readOrder,
  readSections,
  sectionDefaults,
  sectionIds,
  type CountdownView,
  type CountdownWideView,
  type DensityMode,
  type DesignFont,
  type DesignIntroSize,
  type DesignMode,
  type DesignSize,
  type DesignTitleAlign,
  type DesignTitleSize,
  type DesignView,
  type DesignWideView,
  type ShowcaseSize,
  type ShowcaseView,
  type ShowcaseWideView,
  type StackRatio,
  type WritingSize,
  type WritingView,
  type WritingWideView,
  type ArticleView,
  type ArticleWideView,
  type ArticleLeadStep,
  type ArticleLeadMotion,
  type ArticleLeadRoll,
  type ArticleLeadSize,
  type ArticlePairTop,
  type ProjectWideView,
  type BibliaMode,
  type WideMode,
  type BibliaView,
  type BibliaWideView,
  type GithubView,
  type GithubWideView,
  type LinksView,
  type LinksWideView,
  type VisitView,
  type VisitWideView,
  type VisitSize,
  type ShopView,
  type ShopWideView,
  type RowArrive,
  type ProjectSize,
  type ProjectView,
  type SectionId,
  type SectionSettings,
} from "@/config/layout";
import {
  aboutDefaults,
  aboutLayouts,
  aboutPhotoShapes,
  aboutSectionDefaults,
  aboutSectionIds,
  readAboutOrder,
  readAboutSections,
  steamBackgrounds,
  steamLayouts,
  steamModes,
  type AboutLayout,
  type AboutPhotoShape,
  type AboutSectionId,
  type AboutSections,
  type SteamBackground,
  type SteamLayout,
  type SteamMode,
} from "@/config/about-style";
import { footerDefaults, readFooter, type FooterStyle } from "@/config/footer-style";
import { readTopBar, topBarDefaults, type TopBarStyle } from "@/config/topbar-style";
import { heroBgDefaults, readHeroBg, type HeroBg } from "@/config/hero-bg";
import { headerBgDefaults, readHeaderBg, type HeaderBg } from "@/config/header-bg";
import { readShopPage, shopPageDefaults, type ShopPageStyle } from "@/config/shop-page-style";
import { galleryPageDefaults, readGalleryPage, type GalleryPageStyle } from "@/config/gallery-page-style";

export const motionModes = ["full", "subtle", "off"] as const;
export type MotionMode = (typeof motionModes)[number];

// Smooth scrolling of the mouse wheel on the public website. Off = the browser scrolls as usual.
export const smoothScrollModes = ["off", "on"] as const;
export type SmoothScrollMode = (typeof smoothScrollModes)[number];

export const smoothScrollLabels: Record<SmoothScrollMode, string> = {
  off: "Off",
  on: "On",
};

export const smoothScrollHints: Record<SmoothScrollMode, string> = {
  off: "The browser scrolls as usual.",
  on: "The mouse wheel glides softly and stops slowly, like a video. A phone and \"reduce motion\" scroll as usual.",
};

// Blur reveal: an item that is not lit by the screen yet is blurred and sharpens when it is lit.
export const blurModes = ["off", "on"] as const;
export type BlurMode = (typeof blurModes)[number];

export const blurLabels: Record<BlurMode, string> = {
  off: "Off",
  on: "On",
};

export const blurHints: Record<BlurMode, string> = {
  off: "Items come in as they do now.",
  on: "Items that have not reached the screen yet are blurred and sharpen when they are lit, on top of their normal motion. Works with Motion Full and Subtle. Motion Off and \"reduce motion\" stay sharp.",
};

export const blurAgainHints: Record<BlurMode, string> = {
  off: "Once sharp, an item stays sharp when it goes up and out of the screen.",
  on: "An item blurs again while it leaves the top of the screen, and sharpens when it comes back. Needs Blur reveal On.",
};

export const motionLabels: Record<MotionMode, string> = {
  full: "Full",
  subtle: "Subtle",
  off: "Off",
};

export const motionHints: Record<MotionMode, string> = {
  full: "Rows rise, lines draw, photos open, the hero drifts.",
  subtle: "Only soft fades. No drifting and no opening photos.",
  off: "Nothing moves. Slides and the gallery stay on the first item.",
};

type Range = { min: number; max: number; step: number };

export const styleRanges = {
  heroOverlay: { min: 0, max: 80, step: 5 },
  indexVeil: { min: 0, max: 90, step: 5 },
  heroZoom: { min: 100, max: 250, step: 5 },
  indexZoom: { min: 100, max: 250, step: 5 },
  seconds: { min: 3, max: 15, step: 1 },
  projectMedia: { min: 0, max: 40, step: 2 },
  designMedia: { min: 0, max: 60, step: 2 },
  designCount: { min: 3, max: 6, step: 1 },
  showcaseMedia: { min: 0, max: 60, step: 2 },
  writingMedia: { min: 0, max: 60, step: 2 },
  articlesMedia: { min: 0, max: 60, step: 2 },
  articlesLeadRows: { min: 1, max: 5, step: 1 },
  articlesLeadSpace: { min: -1, max: 4, step: 0.5 },
  articlesSpreadRow: { min: 0, max: 6, step: 1 },
  shopMedia: { min: 0, max: 60, step: 2 },
  stackCrop: { min: 0, max: 100, step: 5 },
  steamOpacity: { min: 10, max: 100, step: 5 },
  steamPosition: { min: 0, max: 100, step: 5 },
} as const satisfies Record<string, Range>;

export type SiteStyle = {
  motion: MotionMode;
  smoothScroll: SmoothScrollMode;
  blurReveal: BlurMode;
  blurAgain: BlurMode;
  heroSeconds: number;
  gallerySeconds: number;
  heroOverlay: number;
  heroZoom: number;
  indexZoom: number;
  indexVeil: number;
  heroGray: boolean;
  heroMotion: HeroMotion;
  density: DensityMode;
  projectSize: ProjectSize;
  projectView: ProjectView;
  projectMedia: number;
  countdownView: CountdownView;
  countdownMode: DesignMode;
  countdownWideView: CountdownWideView;
  countdownTitleAlign: DesignTitleAlign;
  countdownTitleFont: DesignFont;
  countdownTitleSize: DesignTitleSize;
  countdownIntroFont: DesignFont;
  countdownIntroSize: DesignIntroSize;
  designSize: DesignSize;
  designView: DesignView;
  designMode: DesignMode;
  designWideView: DesignWideView;
  designMedia: number;
  designCount: number;
  designTitleAlign: DesignTitleAlign;
  designTitleFont: DesignFont;
  designTitleSize: DesignTitleSize;
  designIntroFont: DesignFont;
  designIntroSize: DesignIntroSize;
  showcaseSize: ShowcaseSize;
  showcaseView: ShowcaseView;
  showcaseMode: DesignMode;
  showcaseWideView: ShowcaseWideView;
  showcaseMedia: number;
  showcaseTitleAlign: DesignTitleAlign;
  showcaseTitleFont: DesignFont;
  showcaseTitleSize: DesignTitleSize;
  showcaseIntroFont: DesignFont;
  showcaseIntroSize: DesignIntroSize;
  showcaseStackRatio: StackRatio;
  showcaseStackCrop: number;
  designStackRatio: StackRatio;
  designStackCrop: number;
  writingMode: WideMode;
  writingView: WritingView;
  writingWideView: WritingWideView;
  writingSize: WritingSize;
  writingMedia: number;
  writingTitleAlign: DesignTitleAlign;
  writingTitleFont: DesignFont;
  writingTitleSize: DesignTitleSize;
  writingIntroFont: DesignFont;
  writingIntroSize: DesignIntroSize;
  writingStackRatio: StackRatio;
  writingStackCrop: number;
  articlesMode: WideMode;
  articlesView: ArticleView;
  articlesWideView: ArticleWideView;
  articlesSize: WritingSize;
  articlesMedia: number;
  articlesTitleAlign: DesignTitleAlign;
  articlesTitleFont: DesignFont;
  articlesTitleSize: DesignTitleSize;
  articlesIntroFont: DesignFont;
  articlesIntroSize: DesignIntroSize;
  articlesStackRatio: StackRatio;
  articlesStackCrop: number;
  articlesLeadRows: number;
  articlesLeadStep: ArticleLeadStep;
  articlesLeadMotion: ArticleLeadMotion;
  articlesLeadRoll: ArticleLeadRoll;
  articlesLeadSize: ArticleLeadSize;
  articlesSpreadRow: number;
  articlesPairTop: ArticlePairTop;
  articlesLeadTop: number;
  articlesLeadBottom: number;
  projectMode: DesignMode;
  projectWideView: ProjectWideView;
  projectTitleAlign: DesignTitleAlign;
  projectTitleFont: DesignFont;
  projectTitleSize: DesignTitleSize;
  projectIntroFont: DesignFont;
  projectIntroSize: DesignIntroSize;
  projectStackRatio: StackRatio;
  projectStackCrop: number;
  bibliaMode: BibliaMode;
  bibliaView: BibliaView;
  bibliaWideView: BibliaWideView;
  bibliaSize: WritingSize;
  bibliaTitleAlign: DesignTitleAlign;
  bibliaTitleFont: DesignFont;
  bibliaTitleSize: DesignTitleSize;
  bibliaIntroFont: DesignFont;
  bibliaIntroSize: DesignIntroSize;
  githubMode: DesignMode;
  githubView: GithubView;
  githubWideView: GithubWideView;
  githubTitleAlign: DesignTitleAlign;
  githubTitleFont: DesignFont;
  githubTitleSize: DesignTitleSize;
  githubIntroFont: DesignFont;
  githubIntroSize: DesignIntroSize;
  linksMode: DesignMode;
  linksView: LinksView;
  linksWideView: LinksWideView;
  linksTitleAlign: DesignTitleAlign;
  linksTitleFont: DesignFont;
  linksTitleSize: DesignTitleSize;
  linksIntroFont: DesignFont;
  linksIntroSize: DesignIntroSize;
  visitMode: DesignMode;
  visitView: VisitView;
  visitWideView: VisitWideView;
  visitSize: VisitSize;
  visitTitleAlign: DesignTitleAlign;
  visitTitleFont: DesignFont;
  visitTitleSize: DesignTitleSize;
  visitIntroFont: DesignFont;
  visitIntroSize: DesignIntroSize;
  shopMode: DesignMode;
  shopView: ShopView;
  shopWideView: ShopWideView;
  shopSize: WritingSize;
  shopMedia: number;
  shopTitleAlign: DesignTitleAlign;
  shopTitleFont: DesignFont;
  shopTitleSize: DesignTitleSize;
  shopIntroFont: DesignFont;
  shopIntroSize: DesignIntroSize;
  shopStackRatio: StackRatio;
  shopStackCrop: number;
  bibliaArrive: RowArrive;
  shopArrive: RowArrive;
  designArrive: RowArrive;
  projectArrive: RowArrive;
  showcaseArrive: RowArrive;
  sections: SectionSettings;
  order: SectionId[];
  aboutLayout: AboutLayout;
  aboutPhoto: AboutPhotoShape;
  steamLayout: SteamLayout;
  steamMode: SteamMode;
  steamBackground: SteamBackground;
  steamOpacity: number;
  steamPosition: number;
  aboutSections: AboutSections;
  aboutOrder: AboutSectionId[];
  footer: FooterStyle;
  topBar: TopBarStyle;
  heroBg: HeroBg;
  headerBg: HeaderBg;
  shopPage: ShopPageStyle;
  galleryPage: GalleryPageStyle;
  colorBg: string;
  colorInk: string;
  colorAccent: string;
  // Secondary: the full-width bands (news bar, GitHub, bottom of the footer).
  colorBand: string;
  // Tertiary: reserved. Saved and available as bg-tertiary / text-tertiary-ink, not used yet.
  colorTertiary: string;
};

// Primary white, secondary black, one accent, and a spare tertiary.
export const siteStyleDefaults: SiteStyle = {
  motion: "full",
  smoothScroll: "off",
  blurReveal: "off",
  blurAgain: "off",
  heroSeconds: 7,
  gallerySeconds: 6,
  heroOverlay: 25,
  heroZoom: 140,
  indexZoom: 140,
  indexVeil: 62,
  heroGray: false,
  heroMotion: heroMotionDefaults,
  density: layoutDefaults.density,
  projectSize: layoutDefaults.projectSize,
  projectView: layoutDefaults.projectView,
  projectMedia: layoutDefaults.projectMedia,
  countdownView: layoutDefaults.countdownView,
  countdownMode: layoutDefaults.countdownMode,
  countdownWideView: layoutDefaults.countdownWideView,
  countdownTitleAlign: layoutDefaults.countdownTitleAlign,
  countdownTitleFont: layoutDefaults.countdownTitleFont,
  countdownTitleSize: layoutDefaults.countdownTitleSize,
  countdownIntroFont: layoutDefaults.countdownIntroFont,
  countdownIntroSize: layoutDefaults.countdownIntroSize,
  designSize: layoutDefaults.designSize,
  designView: layoutDefaults.designView,
  designMode: layoutDefaults.designMode,
  designWideView: layoutDefaults.designWideView,
  designMedia: layoutDefaults.designMedia,
  designCount: layoutDefaults.designCount,
  designTitleAlign: layoutDefaults.designTitleAlign,
  designTitleFont: layoutDefaults.designTitleFont,
  designTitleSize: layoutDefaults.designTitleSize,
  designIntroFont: layoutDefaults.designIntroFont,
  designIntroSize: layoutDefaults.designIntroSize,
  showcaseSize: layoutDefaults.showcaseSize,
  showcaseView: layoutDefaults.showcaseView,
  showcaseMode: layoutDefaults.showcaseMode,
  showcaseWideView: layoutDefaults.showcaseWideView,
  showcaseMedia: layoutDefaults.showcaseMedia,
  showcaseTitleAlign: layoutDefaults.showcaseTitleAlign,
  showcaseTitleFont: layoutDefaults.showcaseTitleFont,
  showcaseTitleSize: layoutDefaults.showcaseTitleSize,
  showcaseIntroFont: layoutDefaults.showcaseIntroFont,
  showcaseIntroSize: layoutDefaults.showcaseIntroSize,
  showcaseStackRatio: layoutDefaults.showcaseStackRatio,
  showcaseStackCrop: layoutDefaults.showcaseStackCrop,
  designStackRatio: layoutDefaults.designStackRatio,
  designStackCrop: layoutDefaults.designStackCrop,
  writingMode: layoutDefaults.writingMode,
  writingView: layoutDefaults.writingView,
  writingWideView: layoutDefaults.writingWideView,
  writingSize: layoutDefaults.writingSize,
  writingMedia: layoutDefaults.writingMedia,
  writingTitleAlign: layoutDefaults.writingTitleAlign,
  writingTitleFont: layoutDefaults.writingTitleFont,
  writingTitleSize: layoutDefaults.writingTitleSize,
  writingIntroFont: layoutDefaults.writingIntroFont,
  writingIntroSize: layoutDefaults.writingIntroSize,
  writingStackRatio: layoutDefaults.writingStackRatio,
  writingStackCrop: layoutDefaults.writingStackCrop,
  articlesMode: layoutDefaults.articlesMode,
  articlesView: layoutDefaults.articlesView,
  articlesWideView: layoutDefaults.articlesWideView,
  articlesSize: layoutDefaults.articlesSize,
  articlesMedia: layoutDefaults.articlesMedia,
  articlesTitleAlign: layoutDefaults.articlesTitleAlign,
  articlesTitleFont: layoutDefaults.articlesTitleFont,
  articlesTitleSize: layoutDefaults.articlesTitleSize,
  articlesIntroFont: layoutDefaults.articlesIntroFont,
  articlesIntroSize: layoutDefaults.articlesIntroSize,
  articlesStackRatio: layoutDefaults.articlesStackRatio,
  articlesStackCrop: layoutDefaults.articlesStackCrop,
  articlesLeadRows: layoutDefaults.articlesLeadRows,
  articlesLeadStep: layoutDefaults.articlesLeadStep,
  articlesLeadMotion: layoutDefaults.articlesLeadMotion,
  articlesLeadRoll: "off",
  articlesLeadSize: "large",
  articlesSpreadRow: 6,
  articlesPairTop: "on",
  articlesLeadTop: layoutDefaults.articlesLeadTop,
  articlesLeadBottom: layoutDefaults.articlesLeadBottom,
  projectMode: layoutDefaults.projectMode,
  projectWideView: layoutDefaults.projectWideView,
  projectTitleAlign: layoutDefaults.projectTitleAlign,
  projectTitleFont: layoutDefaults.projectTitleFont,
  projectTitleSize: layoutDefaults.projectTitleSize,
  projectIntroFont: layoutDefaults.projectIntroFont,
  projectIntroSize: layoutDefaults.projectIntroSize,
  projectStackRatio: layoutDefaults.projectStackRatio,
  projectStackCrop: layoutDefaults.projectStackCrop,
  bibliaMode: layoutDefaults.bibliaMode,
  bibliaView: layoutDefaults.bibliaView,
  bibliaWideView: layoutDefaults.bibliaWideView,
  bibliaSize: layoutDefaults.bibliaSize,
  bibliaTitleAlign: layoutDefaults.bibliaTitleAlign,
  bibliaTitleFont: layoutDefaults.bibliaTitleFont,
  bibliaTitleSize: layoutDefaults.bibliaTitleSize,
  bibliaIntroFont: layoutDefaults.bibliaIntroFont,
  bibliaIntroSize: layoutDefaults.bibliaIntroSize,
  githubMode: layoutDefaults.githubMode,
  githubView: layoutDefaults.githubView,
  githubWideView: layoutDefaults.githubWideView,
  githubTitleAlign: layoutDefaults.githubTitleAlign,
  githubTitleFont: layoutDefaults.githubTitleFont,
  githubTitleSize: layoutDefaults.githubTitleSize,
  githubIntroFont: layoutDefaults.githubIntroFont,
  githubIntroSize: layoutDefaults.githubIntroSize,
  linksMode: layoutDefaults.linksMode,
  linksView: layoutDefaults.linksView,
  linksWideView: layoutDefaults.linksWideView,
  linksTitleAlign: layoutDefaults.linksTitleAlign,
  linksTitleFont: layoutDefaults.linksTitleFont,
  linksTitleSize: layoutDefaults.linksTitleSize,
  linksIntroFont: layoutDefaults.linksIntroFont,
  linksIntroSize: layoutDefaults.linksIntroSize,
  visitMode: layoutDefaults.visitMode,
  visitView: layoutDefaults.visitView,
  visitWideView: layoutDefaults.visitWideView,
  visitSize: layoutDefaults.visitSize,
  visitTitleAlign: layoutDefaults.visitTitleAlign,
  visitTitleFont: layoutDefaults.visitTitleFont,
  visitTitleSize: layoutDefaults.visitTitleSize,
  visitIntroFont: layoutDefaults.visitIntroFont,
  visitIntroSize: layoutDefaults.visitIntroSize,
  shopMode: layoutDefaults.shopMode,
  shopView: layoutDefaults.shopView,
  shopWideView: layoutDefaults.shopWideView,
  shopSize: layoutDefaults.shopSize,
  shopMedia: layoutDefaults.shopMedia,
  shopTitleAlign: layoutDefaults.shopTitleAlign,
  shopTitleFont: layoutDefaults.shopTitleFont,
  shopTitleSize: layoutDefaults.shopTitleSize,
  shopIntroFont: layoutDefaults.shopIntroFont,
  shopIntroSize: layoutDefaults.shopIntroSize,
  shopStackRatio: layoutDefaults.shopStackRatio,
  shopStackCrop: layoutDefaults.shopStackCrop,
  bibliaArrive: layoutDefaults.bibliaArrive,
  shopArrive: layoutDefaults.shopArrive,
  designArrive: layoutDefaults.designArrive,
  projectArrive: layoutDefaults.projectArrive,
  showcaseArrive: layoutDefaults.showcaseArrive,
  sections: sectionDefaults,
  order: [...sectionIds],
  aboutLayout: aboutDefaults.aboutLayout,
  aboutPhoto: aboutDefaults.aboutPhoto,
  steamLayout: aboutDefaults.steamLayout,
  steamMode: aboutDefaults.steamMode,
  steamBackground: aboutDefaults.steamBackground,
  steamOpacity: aboutDefaults.steamOpacity,
  steamPosition: aboutDefaults.steamPosition,
  aboutSections: aboutSectionDefaults,
  aboutOrder: [...aboutSectionIds],
  footer: footerDefaults,
  topBar: topBarDefaults,
  heroBg: heroBgDefaults,
  headerBg: headerBgDefaults,
  shopPage: shopPageDefaults,
  galleryPage: galleryPageDefaults,
  colorBg: "#ffffff",
  colorInk: "#000000",
  colorAccent: "#b5532f",
  colorBand: "#000000",
  colorTertiary: "#f2f2f2",
};

function num(v: unknown, range: Range, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  const n = Math.min(range.max, Math.max(range.min, v));
  return Math.round(n / range.step) * range.step;
}

function color(v: unknown, fallback: string): string {
  return typeof v === "string" && hexColor.test(v) ? v.toLowerCase() : fallback;
}

export function readSiteStyle(raw: unknown): SiteStyle {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = siteStyleDefaults;
  return {
    motion: (motionModes as readonly string[]).includes(r.motion as string) ? (r.motion as MotionMode) : d.motion,
smoothScroll: readChoice(r.smoothScroll, smoothScrollModes, d.smoothScroll),
    blurReveal: readChoice(r.blurReveal, blurModes, d.blurReveal),
    blurAgain: readChoice(r.blurAgain, blurModes, d.blurAgain),
    heroSeconds: num(r.heroSeconds, styleRanges.seconds, d.heroSeconds),
    gallerySeconds: num(r.gallerySeconds, styleRanges.seconds, d.gallerySeconds),
    heroOverlay: num(r.heroOverlay, styleRanges.heroOverlay, d.heroOverlay),
    heroZoom: num(r.heroZoom, styleRanges.heroZoom, d.heroZoom),
    indexZoom: num(r.indexZoom, styleRanges.indexZoom, d.indexZoom),
    indexVeil: num(r.indexVeil, styleRanges.indexVeil, d.indexVeil),
    heroGray: typeof r.heroGray === "boolean" ? r.heroGray : d.heroGray,
    heroMotion: readHeroMotion(r.heroMotion),
    density: readChoice(r.density, densityModes, d.density),
    projectSize: readChoice(r.projectSize, projectSizes, d.projectSize),
    projectView: readChoice(r.projectView, projectViews, d.projectView),
    projectMedia: num(r.projectMedia, styleRanges.projectMedia, d.projectMedia),
    countdownView: readChoice(r.countdownView, countdownViews, d.countdownView),
    countdownMode: readChoice(r.countdownMode, designModes, d.countdownMode),
    countdownWideView: readChoice(r.countdownWideView, countdownWideViews, d.countdownWideView),
    countdownTitleAlign: readChoice(r.countdownTitleAlign, designTitleAligns, d.countdownTitleAlign),
    countdownTitleFont: readChoice(r.countdownTitleFont, designTextFonts, d.countdownTitleFont),
    countdownTitleSize: readChoice(r.countdownTitleSize, designTitleSizes, d.countdownTitleSize),
    countdownIntroFont: readChoice(r.countdownIntroFont, designTextFonts, d.countdownIntroFont),
    countdownIntroSize: readChoice(r.countdownIntroSize, designIntroSizes, d.countdownIntroSize),
    designSize: readChoice(r.designSize, designSizes, d.designSize),
    designView: readChoice(r.designView, designViews, d.designView),
    designMode: readChoice(r.designMode, designModes, d.designMode),
    designWideView: readChoice(r.designWideView, designWideViews, d.designWideView),
    designTitleAlign: readChoice(r.designTitleAlign, designTitleAligns, d.designTitleAlign),
    designTitleFont: readChoice(r.designTitleFont, designTextFonts, d.designTitleFont),
    designTitleSize: readChoice(r.designTitleSize, designTitleSizes, d.designTitleSize),
    designIntroFont: readChoice(r.designIntroFont, designTextFonts, d.designIntroFont),
    designIntroSize: readChoice(r.designIntroSize, designIntroSizes, d.designIntroSize),
    showcaseSize: readChoice(r.showcaseSize, showcaseSizes, d.showcaseSize),
    showcaseView: readChoice(r.showcaseView, showcaseViews, d.showcaseView),
    showcaseMode: readChoice(r.showcaseMode, designModes, d.showcaseMode),
    showcaseWideView: readChoice(r.showcaseWideView, showcaseWideViews, d.showcaseWideView),
    showcaseMedia: num(r.showcaseMedia, styleRanges.showcaseMedia, d.showcaseMedia),
    showcaseTitleAlign: readChoice(r.showcaseTitleAlign, designTitleAligns, d.showcaseTitleAlign),
    showcaseTitleFont: readChoice(r.showcaseTitleFont, designTextFonts, d.showcaseTitleFont),
    showcaseTitleSize: readChoice(r.showcaseTitleSize, designTitleSizes, d.showcaseTitleSize),
    showcaseIntroFont: readChoice(r.showcaseIntroFont, designTextFonts, d.showcaseIntroFont),
    showcaseIntroSize: readChoice(r.showcaseIntroSize, designIntroSizes, d.showcaseIntroSize),
    showcaseStackRatio: readChoice(r.showcaseStackRatio, stackRatios, d.showcaseStackRatio),
    showcaseStackCrop: num(r.showcaseStackCrop, styleRanges.stackCrop, d.showcaseStackCrop),
    designStackRatio: readChoice(r.designStackRatio, stackRatios, d.designStackRatio),
    designStackCrop: num(r.designStackCrop, styleRanges.stackCrop, d.designStackCrop),
    writingMode: readChoice(r.writingMode, wideModes, d.writingMode),
    writingView: readChoice(r.writingView, writingViews, d.writingView),
    writingWideView: readChoice(r.writingWideView, writingWideViews, d.writingWideView),
    writingSize: readChoice(r.writingSize, writingSizes, d.writingSize),
    writingMedia: num(r.writingMedia, styleRanges.writingMedia, d.writingMedia),
    writingTitleAlign: readChoice(r.writingTitleAlign, designTitleAligns, d.writingTitleAlign),
    writingTitleFont: readChoice(r.writingTitleFont, designTextFonts, d.writingTitleFont),
    writingTitleSize: readChoice(r.writingTitleSize, designTitleSizes, d.writingTitleSize),
    writingIntroFont: readChoice(r.writingIntroFont, designTextFonts, d.writingIntroFont),
    writingIntroSize: readChoice(r.writingIntroSize, designIntroSizes, d.writingIntroSize),
    writingStackRatio: readChoice(r.writingStackRatio, stackRatios, d.writingStackRatio),
    writingStackCrop: num(r.writingStackCrop, styleRanges.stackCrop, d.writingStackCrop),
    articlesMode: readChoice(r.articlesMode, wideModes, d.articlesMode),
    articlesView: readChoice(r.articlesView, articleViews, d.articlesView),
    articlesWideView: readChoice(r.articlesWideView, articleWideViews, d.articlesWideView),
    articlesSize: readChoice(r.articlesSize, writingSizes, d.articlesSize),
    articlesMedia: num(r.articlesMedia, styleRanges.articlesMedia, d.articlesMedia),
    articlesTitleAlign: readChoice(r.articlesTitleAlign, designTitleAligns, d.articlesTitleAlign),
    articlesTitleFont: readChoice(r.articlesTitleFont, designTextFonts, d.articlesTitleFont),
    articlesTitleSize: readChoice(r.articlesTitleSize, designTitleSizes, d.articlesTitleSize),
    articlesIntroFont: readChoice(r.articlesIntroFont, designTextFonts, d.articlesIntroFont),
    articlesIntroSize: readChoice(r.articlesIntroSize, designIntroSizes, d.articlesIntroSize),
    articlesStackRatio: readChoice(r.articlesStackRatio, stackRatios, d.articlesStackRatio),
    articlesStackCrop: num(r.articlesStackCrop, styleRanges.stackCrop, d.articlesStackCrop),
    articlesLeadRows: num(r.articlesLeadRows, styleRanges.articlesLeadRows, d.articlesLeadRows),
    articlesLeadStep: readChoice(r.articlesLeadStep, articleLeadSteps, d.articlesLeadStep),
    articlesLeadMotion: readChoice(r.articlesLeadMotion, articleLeadMotions, d.articlesLeadMotion),
    articlesLeadRoll: readChoice(r.articlesLeadRoll, articleLeadRolls, d.articlesLeadRoll),
    articlesPairTop: readChoice(r.articlesPairTop, articlePairTops, d.articlesPairTop),
    articlesLeadSize: readChoice(r.articlesLeadSize, articleLeadSizes, d.articlesLeadSize),
    articlesSpreadRow: num(r.articlesSpreadRow, styleRanges.articlesSpreadRow, d.articlesSpreadRow),
    articlesLeadTop: num(r.articlesLeadTop, styleRanges.articlesLeadSpace, d.articlesLeadTop),
    articlesLeadBottom: num(r.articlesLeadBottom, styleRanges.articlesLeadSpace, d.articlesLeadBottom),
    projectMode: readChoice(r.projectMode, designModes, d.projectMode),
    projectWideView: readChoice(r.projectWideView, projectWideViews, d.projectWideView),
    projectTitleAlign: readChoice(r.projectTitleAlign, designTitleAligns, d.projectTitleAlign),
    projectTitleFont: readChoice(r.projectTitleFont, designTextFonts, d.projectTitleFont),
    projectTitleSize: readChoice(r.projectTitleSize, designTitleSizes, d.projectTitleSize),
    projectIntroFont: readChoice(r.projectIntroFont, designTextFonts, d.projectIntroFont),
    projectIntroSize: readChoice(r.projectIntroSize, designIntroSizes, d.projectIntroSize),
    projectStackRatio: readChoice(r.projectStackRatio, stackRatios, d.projectStackRatio),
    projectStackCrop: num(r.projectStackCrop, styleRanges.stackCrop, d.projectStackCrop),
    bibliaMode: readChoice(r.bibliaMode, bibliaModes, d.bibliaMode),
    bibliaView: readChoice(r.bibliaView, bibliaViews, d.bibliaView),
    bibliaWideView: readChoice(r.bibliaWideView, bibliaWideViews, d.bibliaWideView),
    bibliaSize: readChoice(r.bibliaSize, writingSizes, d.bibliaSize),
    bibliaTitleAlign: readChoice(r.bibliaTitleAlign, designTitleAligns, d.bibliaTitleAlign),
    bibliaTitleFont: readChoice(r.bibliaTitleFont, designTextFonts, d.bibliaTitleFont),
    bibliaTitleSize: readChoice(r.bibliaTitleSize, designTitleSizes, d.bibliaTitleSize),
    bibliaIntroFont: readChoice(r.bibliaIntroFont, designTextFonts, d.bibliaIntroFont),
    bibliaIntroSize: readChoice(r.bibliaIntroSize, designIntroSizes, d.bibliaIntroSize),
    githubMode: readChoice(r.githubMode, designModes, d.githubMode),
    githubView: readChoice(r.githubView, githubViews, d.githubView),
    githubWideView: readChoice(r.githubWideView, githubWideViews, d.githubWideView),
    githubTitleAlign: readChoice(r.githubTitleAlign, designTitleAligns, d.githubTitleAlign),
    githubTitleFont: readChoice(r.githubTitleFont, designTextFonts, d.githubTitleFont),
    githubTitleSize: readChoice(r.githubTitleSize, designTitleSizes, d.githubTitleSize),
    githubIntroFont: readChoice(r.githubIntroFont, designTextFonts, d.githubIntroFont),
    githubIntroSize: readChoice(r.githubIntroSize, designIntroSizes, d.githubIntroSize),
    linksMode: readChoice(r.linksMode, designModes, d.linksMode),
    linksView: readChoice(r.linksView, linksViews, d.linksView),
    linksWideView: readChoice(r.linksWideView, linksWideViews, d.linksWideView),
    linksTitleAlign: readChoice(r.linksTitleAlign, designTitleAligns, d.linksTitleAlign),
    linksTitleFont: readChoice(r.linksTitleFont, designTextFonts, d.linksTitleFont),
    linksTitleSize: readChoice(r.linksTitleSize, designTitleSizes, d.linksTitleSize),
    linksIntroFont: readChoice(r.linksIntroFont, designTextFonts, d.linksIntroFont),
    linksIntroSize: readChoice(r.linksIntroSize, designIntroSizes, d.linksIntroSize),
    visitMode: readChoice(r.visitMode, designModes, d.visitMode),
    visitView: readChoice(r.visitView, visitViews, d.visitView),
    visitWideView: readChoice(r.visitWideView, visitWideViews, d.visitWideView),
    visitSize: readChoice(r.visitSize, visitSizes, d.visitSize),
    visitTitleAlign: readChoice(r.visitTitleAlign, designTitleAligns, d.visitTitleAlign),
    visitTitleFont: readChoice(r.visitTitleFont, designTextFonts, d.visitTitleFont),
    visitTitleSize: readChoice(r.visitTitleSize, designTitleSizes, d.visitTitleSize),
    visitIntroFont: readChoice(r.visitIntroFont, designTextFonts, d.visitIntroFont),
    visitIntroSize: readChoice(r.visitIntroSize, designIntroSizes, d.visitIntroSize),
    shopMode: readChoice(r.shopMode, designModes, d.shopMode),
    shopView: readChoice(r.shopView, shopViews, d.shopView),
    shopWideView: readChoice(r.shopWideView, shopWideViews, d.shopWideView),
    shopSize: readChoice(r.shopSize, writingSizes, d.shopSize),
    shopMedia: num(r.shopMedia, styleRanges.shopMedia, d.shopMedia),
    shopTitleAlign: readChoice(r.shopTitleAlign, designTitleAligns, d.shopTitleAlign),
    shopTitleFont: readChoice(r.shopTitleFont, designTextFonts, d.shopTitleFont),
    shopTitleSize: readChoice(r.shopTitleSize, designTitleSizes, d.shopTitleSize),
    shopIntroFont: readChoice(r.shopIntroFont, designTextFonts, d.shopIntroFont),
    shopIntroSize: readChoice(r.shopIntroSize, designIntroSizes, d.shopIntroSize),
    shopStackRatio: readChoice(r.shopStackRatio, stackRatios, d.shopStackRatio),
    shopStackCrop: num(r.shopStackCrop, styleRanges.stackCrop, d.shopStackCrop),
    bibliaArrive: readChoice(r.bibliaArrive, rowArrives, d.bibliaArrive),
    shopArrive: readChoice(r.shopArrive, rowArrives, d.shopArrive),
    designArrive: readChoice(r.designArrive, rowArrives, d.designArrive),
    projectArrive: readChoice(r.projectArrive, rowArrives, d.projectArrive),
    showcaseArrive: readChoice(r.showcaseArrive, rowArrives, d.showcaseArrive),
    designMedia: num(r.designMedia, styleRanges.designMedia, d.designMedia),
    designCount: num(r.designCount, styleRanges.designCount, d.designCount),
    sections: readSections(r.sections),
    order: readOrder(r.order),
    aboutLayout: readChoice(r.aboutLayout, aboutLayouts, d.aboutLayout),
    aboutPhoto: readChoice(r.aboutPhoto, aboutPhotoShapes, d.aboutPhoto),
    steamLayout: readChoice(r.steamLayout, steamLayouts, d.steamLayout),
    steamMode: readChoice(r.steamMode, steamModes, d.steamMode),
    steamBackground: readChoice(r.steamBackground, steamBackgrounds, d.steamBackground),
    steamOpacity: num(r.steamOpacity, styleRanges.steamOpacity, d.steamOpacity),
    steamPosition: num(r.steamPosition, styleRanges.steamPosition, d.steamPosition),
    aboutSections: readAboutSections(r.aboutSections),
    aboutOrder: readAboutOrder(r.aboutOrder),
    footer: readFooter(r.footer),
    topBar: readTopBar(r.topBar),
    heroBg: readHeroBg(r.heroBg),
    headerBg: readHeaderBg(r.headerBg),
    shopPage: readShopPage(r.shopPage),
    galleryPage: readGalleryPage(r.galleryPage),
    colorBg: color(r.colorBg, d.colorBg),
    colorInk: color(r.colorInk, d.colorInk),
    colorAccent: color(r.colorAccent, d.colorAccent),
    colorBand: color(r.colorBand, d.colorBand),
    colorTertiary: color(r.colorTertiary, d.colorTertiary),
  };
}

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// "pct" percent of a, the rest of b. Returns a hex color.
function mix(a: string, b: string, pct: number): string {
  const x = channels(a);
  const y = channels(b);
  const out = x.map((v, i) => Math.round((v * pct) / 100 + y[i] * (1 - pct / 100)));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

// White text on a dark color, black text on a light one.
function onColor(hex: string): string {
  return luminance(hex) < 0.179 ? "#ffffff" : "#000000";
}

type PaletteInput = Pick<SiteStyle, "colorBg" | "colorInk" | "colorAccent"> &
  Partial<Pick<SiteStyle, "colorBand" | "colorTertiary">>;

// Light mode: the theme variables of the website, made from its colors.
export function sitePalette(style: PaletteInput): CSSProperties {
  const { colorBg: bg, colorInk: ink, colorAccent: accent } = style;
  const band = style.colorBand ?? siteStyleDefaults.colorBand;
  const tertiary = style.colorTertiary ?? siteStyleDefaults.colorTertiary;
  const bandInk = onColor(band);
  return {
    "--c-bg": bg,
    "--c-surface": bg,
    "--c-ink": ink,
    "--c-ink-soft": mix(ink, bg, 62),
    "--c-line": mix(ink, bg, 18),
    "--c-highlight": mix(ink, bg, 8),
    "--c-accent": accent,
    "--c-accent-ink": onColor(accent),
    "--c-band": band,
    "--c-band-ink": bandInk,
    "--c-band-line": mix(bandInk, band, 22),
    "--c-tertiary": tertiary,
    "--c-tertiary-ink": onColor(tertiary),
  } as CSSProperties;
}

// Dark mode, made from the same colors. The page turns near-black, the text takes the page color, and the
// bands become a slightly lighter gray so they stay visible (styles/site-mode.css picks these).
export function siteDarkPalette(style: PaletteInput): CSSProperties {
  const { colorBg: bg, colorInk: ink, colorAccent: accent } = style;
  const tertiary = style.colorTertiary ?? siteStyleDefaults.colorTertiary;
  const dBg = luminance(ink) < 0.25 ? ink : "#0b0b0b";
  const dInk = luminance(bg) > 0.5 ? bg : "#f5f5f5";
  const dBand = mix("#ffffff", dBg, 9);
  const dTertiary = mix(tertiary, dBg, 22);
  return {
    "--d-bg": dBg,
    "--d-surface": dBg,
    "--d-ink": dInk,
    "--d-ink-soft": mix(dInk, dBg, 62),
    "--d-line": mix(dInk, dBg, 18),
    "--d-highlight": mix(dInk, dBg, 8),
    "--d-accent": accent,
    "--d-accent-ink": onColor(accent),
    "--d-band": dBand,
    "--d-band-ink": dInk,
    "--d-band-line": mix(dInk, dBand, 20),
    "--d-tertiary": dTertiary,
    "--d-tertiary-ink": onColor(dTertiary),
  } as CSSProperties;
}