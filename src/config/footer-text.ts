// Color of the text in the footer columns (Note, Explore and Connect): headings, texts and links.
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

export type FooterText = { color: FooterTextColor };

// The default is the original look.
export const footerTextDefaults: FooterText = { color: "ink" };

// Safe reader: missing or dirty data gives the default.
export function readFooterText(raw: unknown): FooterText {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return { color: readChoice(r.color, footerTextColors, footerTextDefaults.color) };
}