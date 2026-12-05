// Color and size of the text in the footer columns (Note, Explore and Connect): headings, texts and links.
// Customize studio, Bars & footer, Footer. Plain data. Stored inside profiles.site_style.footer.text.
import { readChoice } from "@/config/layout";

export const footerTextColors = ["ink", "shade"] as const;
export type FooterTextColor = (typeof footerTextColors)[number];

export const footerTextColorLabels: Record<FooterTextColor, string> = { ink: "Footer text", shade: "Darker shade" };

export const footerTextColorHints: Record<FooterTextColor, string> = {
  ink: "The same color as before (the original).",
  shade:
    "A darker version of the footer background, found by itself (pink gives dark pink), the same shade as the big name can use. On a dark footer it turns lighter so it stays readable. Old browsers keep the footer text color.",
};

// Size of all the text in the columns together: the headings, the texts and the links.
export const footerTextSizes = ["small", "normal", "large"] as const;
export type FooterTextSize = (typeof footerTextSizes)[number];

export const footerTextSizeLabels: Record<FooterTextSize, string> = {
  small: "Small",
  normal: "Normal",
  large: "Large",
};

export const footerTextSizeHints: Record<FooterTextSize, string> = {
  small: "A little smaller than the original.",
  normal: "The size of the original.",
  large: "Bigger and easier to read. The footer gets a little taller, so a Pinned big name may get a little smaller.",
};

export type FooterText = { color: FooterTextColor; size: FooterTextSize };

// The defaults are the original look.
export const footerTextDefaults: FooterText = { color: "ink", size: "normal" };

// Safe reader: missing or dirty data gives the default.
export function readFooterText(raw: unknown): FooterText {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = footerTextDefaults;
  return {
    color: readChoice(r.color, footerTextColors, d.color),
    size: readChoice(r.size, footerTextSizes, d.size),
  };
}