// The big name in the footer (the username): font, how it appears, size and color.
// Customize studio, Bars & footer, Footer. Plain data. Stored inside profiles.site_style.footer.bigName.
import { readChoice } from "@/config/layout";

export const bigNameFonts = ["voice", "anton", "archivo"] as const;
export type BigNameFont = (typeof bigNameFonts)[number];

export const bigNameFontLabels: Record<BigNameFont, string> = {
  voice: "Serif (original)",
  anton: "Anton",
  archivo: "Archivo Black",
};

export const bigNameFontHints: Record<BigNameFont, string> = {
  voice: "Instrument Serif: thin and elegant (the original).",
  anton: "Tall, straight and heavy, like a newspaper headline.",
  archivo: "Wide, straight and very heavy.",
};

// Height of the box that cuts the name, in em of the name. "below" = under the columns (the band cuts the name),
// "above" = above the columns (the whole name shows). Measured from the font files, so about the same part of the
// capital letters shows in every font. Change a number here if a font looks cut too much or too little.
export const bigNameCut: Record<BigNameFont, { below: number; above: number }> = {
  voice: { below: 0.74, above: 0.85 },
  anton: { below: 0.8, above: 0.94 },
  archivo: { below: 0.75, above: 0.87 },
};

// How much of the height of the letters shows (the rest is hidden behind the band). Auto = as before: the band cuts
// the name under the columns, the whole name shows above them and with the Pinned curtain. The footer is as tall as
// what shows, so a smaller part gives a shorter footer.
export const bigNameShows = ["auto", "full", "seventy", "half", "third"] as const;
export type BigNameShow = (typeof bigNameShows)[number];

export const bigNameShowLabels: Record<BigNameShow, string> = {
  auto: "Auto",
  full: "100%",
  seventy: "70%",
  half: "50%",
  third: "30%",
};

export const bigNameShowHints: Record<BigNameShow, string> = {
  auto: "As before: the band cuts the name a little.",
  full: "The whole height of the letters shows.",
  seventy: "The upper 70 percent of the letters shows.",
  half: "Only the upper half of the letters shows.",
  third: "Only the upper 30 percent of the letters shows.",
};

export const bigNameShowRatio = { full: 1, seventy: 0.7, half: 0.5, third: 0.3 } as const;

// Height of the box that shows the name, in em. Only a fallback: the page measures the real letters (BigName.tsx).
export function bigNameBox(font: BigNameFont, place: "above" | "below", show: BigNameShow): number {
  const cut = bigNameCut[font];
  if (show === "auto") return cut[place];
  const letters = (cut.above - cut.below) / 0.14;
  const start = Math.max(0, cut.above - letters);
  return start + letters * bigNameShowRatio[show];
}

// Whole name moves as one word, or every letter moves on its own.
export const bigNameSplits = ["word", "letters"] as const;
export type BigNameSplit = (typeof bigNameSplits)[number];

export const bigNameSplitLabels: Record<BigNameSplit, string> = { word: "Whole name", letters: "Letter by letter" };

export const bigNameSplitHints: Record<BigNameSplit, string> = {
  word: "The name rises as one word (the original).",
  letters: "Each letter rises one after another and bounces a little, softly. The letters lose their pairing (kerning) a little.",
};

// Once: it plays when the footer shows the name. Scroll: it follows the scroll, forward and backward.
export const bigNameReveals = ["once", "scroll"] as const;
export type BigNameReveal = (typeof bigNameReveals)[number];

export const bigNameRevealLabels: Record<BigNameReveal, string> = { once: "Once", scroll: "Follows the scroll" };

export const bigNameRevealHints: Record<BigNameReveal, string> = {
  once: "The name rises when the footer opens. Scrolling back up does not move it down: it hides only when the footer is fully shut, so it rises again the next time.",
  scroll:
    "It grows and fades back with your scroll, up and down, while the footer opens or closes. With Pinned curtain it follows the curtain.",
};

// Normal: the size of the original. Edge: the size is found by itself so the name touches both sides of the screen.
export const bigNameFits = ["normal", "edge"] as const;
export type BigNameFit = (typeof bigNameFits)[number];

export const bigNameFitLabels: Record<BigNameFit, string> = { normal: "Normal", edge: "Edge to edge" };

export const bigNameFitHints: Record<BigNameFit, string> = {
  normal: "The size of the original.",
  edge: "The name is made as large as needed to touch the left and the right of the screen. Align has no effect then.",
};

// Footer text: the color of the other footer text (the original). Shade: a clearly darker version of the footer
// background. Tonal: the footer background itself, only a little darker or lighter (quiet, like a watermark).
export const bigNameColors = ["ink", "shade", "tonal"] as const;
export type BigNameColor = (typeof bigNameColors)[number];

export const bigNameColorLabels: Record<BigNameColor, string> = {
  ink: "Footer text",
  shade: "Darker shade",
  tonal: "Tone on tone",
};

export const bigNameColorHints: Record<BigNameColor, string> = {
  ink: "The same color as the other footer text (the original).",
  shade:
    "A darker version of the footer background, found by itself (pink gives dark pink). On a dark footer it turns lighter so it stays readable. Old browsers keep the footer text color.",
  tonal:
    "The footer color itself, only a little lighter on a dark footer and a little darker on a light one, found by itself. Quiet, like a watermark. Old browsers keep the footer text color.",
};

export type BigNameStyle = {
  font: BigNameFont;
  split: BigNameSplit;
  reveal: BigNameReveal;
  fit: BigNameFit;
  color: BigNameColor;
  show: BigNameShow;
};

// The defaults are the original look and motion.
export const bigNameDefaults: BigNameStyle = {
  font: "voice",
  split: "word",
  reveal: "once",
  fit: "normal",
  color: "ink",
  show: "auto",
};

// Safe reader: missing or dirty data gives the default.
export function readBigName(raw: unknown): BigNameStyle {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = bigNameDefaults;
  return {
    font: readChoice(r.font, bigNameFonts, d.font),
    split: readChoice(r.split, bigNameSplits, d.split),
    reveal: readChoice(r.reveal, bigNameReveals, d.reveal),
    fit: readChoice(r.fit, bigNameFits, d.fit),
    color: readChoice(r.color, bigNameColors, d.color),
    show: readChoice(r.show, bigNameShows, d.show),
  };
}