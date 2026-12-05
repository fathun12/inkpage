// INKPAGE: background of the header bar (Customize studio, Bars & footer, Header background). Plain data.
// Stored inside profiles.site_style.headerBg. readHeaderBg never throws.
// Separate from the footer background: both use the animation files in components/site/footer/bg/,
// but each keeps its own settings.
import { readChoice } from "@/config/layout";

// Color: the flat bar (the original). Media: a picture, GIF or video. Animated: an animation from the registry.
export const headerBgModes = ["color", "media", "animated"] as const;
export type HeaderBgMode = (typeof headerBgModes)[number];

export const headerBgModeLabels: Record<HeaderBgMode, string> = {
  color: "Color",
  media: "Media",
  animated: "Animated",
};

export type HeaderBg = {
  mode: HeaderBgMode;
  // Id of the animation (Animated): a key of the registry in components/site/footer/bg/registry.ts.
  animation: string;
};

// The defaults are the original look.
export const headerBgDefaults: HeaderBg = { mode: "color", animation: "" };

// Safe reader: missing or dirty data gives the default.
export function readHeaderBg(raw: unknown): HeaderBg {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = headerBgDefaults;
  return {
    mode: readChoice(r.mode, headerBgModes, d.mode),
    animation: typeof r.animation === "string" && /^[a-z0-9-]{1,40}$/.test(r.animation) ? r.animation : "",
  };
}