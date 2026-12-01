// The text and the buttons on the site-page of the Shop page (the first one, under the news bar).
// Plain data: no database and no React here. The look is stored in profiles.site_style.shopPage.siteText.
// The words and the buttons are written in Pages, Shop tab (profiles.site.shopPage).

import { hexColor } from "@/config/background";
import { designTextFonts, readChoice, type DesignFont } from "@/config/layout";
import type { ShopPageText, SiteButton, SiteTextSet } from "@/config/site-content";

// The three levels of text, from the biggest to the smallest.
export const spLevels = ["main", "h2", "h3"] as const;
export type SpLevel = (typeof spLevels)[number];

export const spLevelLabels: Record<SpLevel, string> = { main: "Main text", h2: "H2", h3: "H3" };

export const spSizes = ["tiny", "small", "medium", "large", "huge", "giant"] as const;
export type SpSize = (typeof spSizes)[number];

export const spSizeLabels: Record<SpSize, string> = {
  tiny: "Tiny",
  small: "Small",
  medium: "Medium",
  large: "Large",
  huge: "Huge",
  giant: "Giant",
};

// The clamp makes a big size shrink on a phone, so a title never runs off the screen.
export const spSizeCss: Record<SpSize, string> = {
  tiny: "clamp(0.875rem, 2vw, 1rem)",
  small: "clamp(1.125rem, 3vw, 1.5rem)",
  medium: "clamp(1.5rem, 4.5vw, 2.5rem)",
  large: "clamp(2rem, 7vw, 4rem)",
  huge: "clamp(2.75rem, 10vw, 6.5rem)",
  giant: "clamp(3.25rem, 14vw, 10rem)",
};

// The style of the letters of one level: normal, slanted or heavy.
export const spFontStyles = ["regular", "italic", "bold"] as const;
export type SpFontStyle = (typeof spFontStyles)[number];

export const spFontStyleLabels: Record<SpFontStyle, string> = { regular: "Regular", italic: "Italic", bold: "Bold" };

export const spFontStyleHints: Record<SpFontStyle, string> = {
  regular: "The normal weight.",
  italic: "Slanted letters. A font without an italic file is slanted by the browser.",
  bold: "Heavy letters. The font needs a bold file: Instrument Serif and DM Serif Display have none (nothing changes), DM Mono only reaches a medium weight.",
};

// How the texts change when there are two or more of them.
export const spChanges = ["fade", "slide", "roll"] as const;
export type SpChange = (typeof spChanges)[number];

export const spChangeLabels: Record<SpChange, string> = { fade: "Fade", slide: "Slide right", roll: "Roll down" };

export const spChangeHints: Record<SpChange, string> = {
  fade: "The texts fade into each other.",
  slide: "The text moves to the right: the old one leaves to the right and the next one comes in from the left.",
  roll: "The text rolls down: the old one is wiped away from the top downward and the next one opens from the top downward.",
};

export const spAligns = ["left", "center", "right", "justify"] as const;
export type SpAlign = (typeof spAligns)[number];

export const spAlignLabels: Record<SpAlign, string> = {
  left: "Left",
  center: "Center",
  right: "Right",
  justify: "Justified",
};

export const spAlignHints: Record<SpAlign, string> = {
  left: "Every line starts at the left.",
  center: "Every line is centered.",
  right: "Every line ends at the right.",
  justify: "Both edges are straight. It only shows in text of two lines or more (the last line stays at the left).",
};

// The eight places. Top left is not offered: the label (the username) sits there.
export const spPositions = [
  "top-center",
  "top-right",
  "middle-left",
  "center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;
export type SpPosition = (typeof spPositions)[number];

export const spPositionLabels: Record<SpPosition, string> = {
  "top-center": "Top center",
  "top-right": "Top right",
  "middle-left": "Middle left",
  center: "Center",
  "middle-right": "Middle right",
  "bottom-left": "Bottom left",
  "bottom-center": "Bottom center",
  "bottom-right": "Bottom right",
};

export const spPositionParts: Record<SpPosition, { v: "top" | "middle" | "bottom"; h: "left" | "center" | "right" }> = {
  "top-center": { v: "top", h: "center" },
  "top-right": { v: "top", h: "right" },
  "middle-left": { v: "middle", h: "left" },
  center: { v: "middle", h: "center" },
  "middle-right": { v: "middle", h: "right" },
  "bottom-left": { v: "bottom", h: "left" },
  "bottom-center": { v: "bottom", h: "center" },
  "bottom-right": { v: "bottom", h: "right" },
};

// How wide the block of text is, compared with the frame (the Wide column of the Shop page).
export const spWidths = ["narrow", "medium", "wide", "full"] as const;
export type SpWidth = (typeof spWidths)[number];

export const spWidthLabels: Record<SpWidth, string> = { narrow: "Narrow", medium: "Medium", wide: "Wide", full: "Full" };
export const spWidthCss: Record<SpWidth, string> = { narrow: "34%", medium: "50%", wide: "72%", full: "100%" };
export const spWidthHints: Record<SpWidth, string> = {
  narrow: "A third of the frame.",
  medium: "Half of the frame.",
  wide: "Almost three quarters of the frame.",
  full: "The whole frame.",
};

// The strip is cut into 12 equal rows. Text and buttons move in steps of one row, at most 3.
export const spRows = 12;

// From the top it can only move down, from the bottom only up, from the middle both ways.
export function spShiftRange(pos: SpPosition): { min: number; max: number } {
  const v = spPositionParts[pos].v;
  return v === "top" ? { min: 0, max: 3 } : v === "bottom" ? { min: -3, max: 0 } : { min: -3, max: 3 };
}

export function clampShift(pos: SpPosition, value: unknown): number {
  const n = typeof value === "number" && Number.isFinite(value) ? Math.round(value) : 0;
  const r = spShiftRange(pos);
  return Math.min(r.max, Math.max(r.min, n)) || 0;
}

export function spShiftLabel(n: number): string {
  if (n === 0) return "at its place";
  const rows = Math.abs(n);
  return `${rows} row${rows === 1 ? "" : "s"} ${n > 0 ? "down" : "up"}`;
}

export type SpLevelStyle = { color: string; font: DesignFont; size: SpSize; face: SpFontStyle };

export type SiteTextStyle = {
  main: SpLevelStyle;
  h2: SpLevelStyle;
  h3: SpLevelStyle;
  align: SpAlign;
  pos: SpPosition;
  dy: number;
  width: SpWidth;
  btnPos: SpPosition;
  btnDy: number;
  btnColor: string;
  // How the texts take turns when there are two or more.
  change: SpChange;
};

export const siteTextDefaults: SiteTextStyle = {
  main: { color: "#ffffff", font: "default", size: "large", face: "regular" },
  h2: { color: "#ffffff", font: "default", size: "medium", face: "regular" },
  h3: { color: "#ffffff", font: "default", size: "small", face: "regular" },
  align: "left",
  pos: "bottom-left",
  dy: 0,
  width: "medium",
  btnPos: "bottom-left",
  btnDy: 0,
  btnColor: "#ffffff",
  change: "fade",
};

function obj(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function color(v: unknown, fallback: string): string {
  return typeof v === "string" && hexColor.test(v) ? v.toLowerCase() : fallback;
}

function level(v: unknown, d: SpLevelStyle): SpLevelStyle {
  const o = obj(v);
  return {
    color: color(o.color, d.color),
    font: readChoice(o.font, designTextFonts, d.font),
    size: readChoice(o.size, spSizes, d.size),
    face: readChoice(o.face, spFontStyles, d.face),
  };
}

// Safe reader: missing or dirty data gives the default. Never throws.
export function readSiteText(raw: unknown): SiteTextStyle {
  const r = obj(raw);
  const d = siteTextDefaults;
  const pos = readChoice(r.pos, spPositions, d.pos);
  const btnPos = readChoice(r.btnPos, spPositions, d.btnPos);
  return {
    main: level(r.main, d.main),
    h2: level(r.h2, d.h2),
    h3: level(r.h3, d.h3),
    align: readChoice(r.align, spAligns, d.align),
    pos,
    dy: clampShift(pos, r.dy),
    width: readChoice(r.width, spWidths, d.width),
    btnPos,
    btnDy: clampShift(btnPos, r.btnDy),
    btnColor: color(r.btnColor, d.btnColor),
    change: readChoice(r.change, spChanges, d.change),
  };
}

// What is written in Pages for the site-page.
export type SitePageContent = {
  texts: SiteTextSet[];
  buttons: SiteButton[];
};

export function sitePageContent(shop: ShopPageText): SitePageContent {
  return { texts: shop.siteTexts, buttons: shop.siteButtons };
}

// The design guide shown in Customize (numbers worked out from styles/site.css and styles/site-page-text.css).
export const spDesignGuide = [
  "File: 2560 px wide. Shapes that work well: 32:9 (2560 x 720), 3:1 (2560 x 853), 21:9 (2560 x 1097) and 16:9 (2560 x 1440). The strip always runs edge to edge.",
  "Frame: the text stays in the middle of the screen. Free space at each side: about 15% on a 1920 px screen, 10% on a 1366 px laptop, 5% on a phone. Keep the important parts of your design inside the middle 70% of the width.",
  "Label zone: your name and the menu sit on top of the strip. Keep the top 250 px of a 2560 px wide file free of anything important (on a 1920 px screen the zone is about 190 px, on a phone about 116 px). Text at the top starts 1 rem under the label.",
  "Rows: the strip is cut into 12 equal rows. A row is about 60 px in a 2560 x 720 file, 71 px in 2560 x 853, 91 px in 2560 x 1097 and 120 px in 2560 x 1440. Text and buttons move in steps of one row, up to 3.",
  "Bottom: text at the bottom keeps 2 rem free under it.",
  "A phone shows the strip narrower, so the label zone is a bigger part of it and the strip grows to fit the text. Keep the picture simple at the top and write the words in Pages, not inside the picture.",
] as const;