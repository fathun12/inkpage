// INKPAGE: what fills the hero of Home (Customize, Hero background). Plain data.
// Stored inside profiles.site_style.heroBg. readHeroBg never throws.
// Media = the photos and videos of the hero (the original). Color = a flat site color.
// Animated = an animation of the shared registry (components/site/footer/bg/registry.ts, the same files the
// footer uses; each keeps its own choice), drawn on the chosen color.
import { readChoice } from "@/config/layout";
import { heroCurtainDefaults, readHeroCurtain, type HeroCurtain } from "@/config/hero-curtain";

export const heroBgModes = ["media", "color", "animated"] as const;
export type HeroBgMode = (typeof heroBgModes)[number];

export const heroBgModeLabels: Record<HeroBgMode, string> = { media: "Media", color: "Color", animated: "Animated" };

// The flat color behind (Color and Animated). Black is the original look of the hero.
export const heroBgSources = ["black", "primary", "secondary", "accent", "tertiary"] as const;
export type HeroBgSource = (typeof heroBgSources)[number];

export const heroBgSourceLabels: Record<HeroBgSource, string> = {
  black: "Black (original)",
  primary: "Primary",
  secondary: "Secondary",
  accent: "Accent",
  tertiary: "Tertiary",
};

// color = the background, ink = the text on it (the hero text follows it). The variables come from the Colors panel.
const paint: Record<HeroBgSource, { color: string; ink: string }> = {
  black: { color: "#000000", ink: "#ffffff" },
  primary: { color: "var(--c-bg)", ink: "var(--c-ink)" },
  secondary: { color: "var(--c-band)", ink: "var(--c-band-ink)" },
  accent: { color: "var(--c-accent)", ink: "var(--c-accent-ink)" },
  tertiary: { color: "var(--c-tertiary)", ink: "var(--c-tertiary-ink)" },
};

export function heroBgPaint(source: HeroBgSource): { color: string; ink: string } {
  return paint[source];
}

export type HeroBg = {
  mode: HeroBgMode;
  source: HeroBgSource;
  // Id of the animation (Animated): a key of the registry.
  animation: string;
  // Pinned hero and the curtain page (Customize, Hero, Hero motion).
  curtain: HeroCurtain;
};

// The default is the original look.
export const heroBgDefaults: HeroBg = { mode: "media", source: "black", animation: "", curtain: heroCurtainDefaults };

export function readHeroBg(raw: unknown): HeroBg {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = heroBgDefaults;
  return {
    mode: readChoice(r.mode, heroBgModes, d.mode),
    source: readChoice(r.source, heroBgSources, d.source),
    animation: typeof r.animation === "string" && /^[a-z0-9-]{1,40}$/.test(r.animation) ? r.animation : "",
    curtain: readHeroCurtain(r.curtain),
  };
}