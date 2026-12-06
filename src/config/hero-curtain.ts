// Hero motion: the pinned hero and the curtain page (Customize, Hero). Plain data.
// Stored inside profiles.site_style.heroBg.curtain. readHeroCurtain never throws.
import { readChoice } from "@/config/layout";

export const heroCurtainModes = ["standard", "pinned"] as const;
export type HeroCurtainMode = (typeof heroCurtainModes)[number];

export const heroCurtainModeLabels: Record<HeroCurtainMode, string> = {
  standard: "Standard",
  pinned: "Pinned hero",
};

export const heroCurtainModeHints: Record<HeroCurtainMode, string> = {
  standard: "The hero scrolls away with the page (the original).",
  pinned: "The hero stays still and the page slides up over it like a curtain.",
};

// The top corners of the page that covers the hero.
export const heroCurtainRounds = ["off", "jelly"] as const;
export type HeroCurtainRound = (typeof heroCurtainRounds)[number];

export const heroCurtainRoundLabels: Record<HeroCurtainRound, string> = {
  off: "Straight",
  jelly: "Jelly",
};

export const heroCurtainRoundHints: Record<HeroCurtainRound, string> = {
  off: "The edge of the page stays straight.",
  jelly:
    "Scrolling up: the two ends of the page's top edge are pulled up into curved horns with a soft jelly bounce. Scrolling down, or when you stop: they sink back and the edge is straight.",
};

export const heroCurtainRadius = { min: 8, max: 64, step: 4 } as const;

export type HeroCurtain = {
  mode: HeroCurtainMode;
  round: HeroCurtainRound;
  radius: number;
};

export const heroCurtainDefaults: HeroCurtain = { mode: "standard", round: "jelly", radius: 32 };

export function readHeroCurtain(raw: unknown): HeroCurtain {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = heroCurtainDefaults;
  const n = typeof r.radius === "number" && Number.isFinite(r.radius) ? r.radius : d.radius;
  const kept = Math.min(heroCurtainRadius.max, Math.max(heroCurtainRadius.min, n));
  return {
    mode: readChoice(r.mode, heroCurtainModes, d.mode),
    round: readChoice(r.round, heroCurtainRounds, d.round),
    radius: Math.round(kept / heroCurtainRadius.step) * heroCurtainRadius.step,
  };
}