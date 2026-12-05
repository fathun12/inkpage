// Background of the footer (Customize studio, Bars & footer, Footer). Plain data.
// Stored inside profiles.site_style.footer.bg. readFooterBg never throws.
import { readChoice } from "@/config/layout";

// Color: a flat site color. Media: a picture, video or GIF (not ready yet). Animated: an animation from a file (not ready yet).
export const footerBgModes = ["color", "media", "animated"] as const;
export type FooterBgMode = (typeof footerBgModes)[number];

export const footerBgModeLabels: Record<FooterBgMode, string> = {
  color: "Color",
  media: "Media",
  animated: "Animated",
};

// The modes the studio shows. Add "media" and "animated" here when they are ready.
export const footerBgReady: readonly FooterBgMode[] = ["color", "media", "animated"];

// The flat color of the upper part of the footer. Animated and Media sit on top of it.
export const footerBgSources = ["tertiary", "secondary"] as const;
export type FooterBgSource = (typeof footerBgSources)[number];

export const footerBgSourceLabels: Record<FooterBgSource, string> = {
  tertiary: "Tertiary (original)",
  secondary: "Secondary",
};

export const footerBgSourceHints: Record<FooterBgSource, string> = {
  tertiary: "The Tertiary color of the site (the original).",
  secondary:
    "The Secondary color of the site, the same as the thin band at the bottom. The big name and the column text follow it.",
};

export type FooterBg = {
  mode: FooterBgMode;
  source: FooterBgSource;
  // Id of the animation (Animated): a key of the registry in components/site/footer/bg/registry.ts.
  animation: string;
};

// The defaults are the original look.
export const footerBgDefaults: FooterBg = { mode: "color", source: "tertiary", animation: "" };

// Safe reader: missing or dirty data gives the default.
export function readFooterBg(raw: unknown): FooterBg {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = footerBgDefaults;
  return {
    mode: readChoice(r.mode, footerBgModes, d.mode),
    source: readChoice(r.source, footerBgSources, d.source),
    animation: typeof r.animation === "string" && /^[a-z0-9-]{1,40}$/.test(r.animation) ? r.animation : "",
  };
}