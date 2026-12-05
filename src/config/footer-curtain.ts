// Footer motion: the curtain (Customize studio, Bars & footer, Footer). Plain data.
// Stored inside profiles.site_style.footer.curtain. readCurtain never throws.
import { readChoice } from "@/config/layout";

// Standard: the footer scrolls with the page (the original). Pinned: the footer stays still and the page slides up like a curtain.
export const footerCurtainModes = ["standard", "pinned"] as const;
export type FooterCurtainMode = (typeof footerCurtainModes)[number];

export const footerCurtainModeLabels: Record<FooterCurtainMode, string> = {
  standard: "Standard",
  pinned: "Pinned curtain",
};

export const footerCurtainModeHints: Record<FooterCurtainMode, string> = {
  standard: "The footer scrolls up with the page (the original).",
  pinned:
    "The footer stays still and the page slides up like a curtain to open it. If the footer is taller than the screen, the page opens one screen of it and the rest scrolls as usual.",
};

// The lower corners of the page above the footer.
export const footerCurtainRounds = ["off", "jelly"] as const;
export type FooterCurtainRound = (typeof footerCurtainRounds)[number];

export const footerCurtainRoundLabels: Record<FooterCurtainRound, string> = {
  off: "Straight",
  jelly: "Jelly",
};

export const footerCurtainRoundHints: Record<FooterCurtainRound, string> = {
  off: "The edge of the page stays straight.",
  jelly:
    "Scrolling up (the footer closes): the corners round with a soft jelly bounce. Scrolling down, or when you stop: they go straight again.",
};

// Size of the rounded corners, in px.
export const footerCurtainRadius = { min: 8, max: 64, step: 4 } as const;

export type FooterCurtain = {
  mode: FooterCurtainMode;
  round: FooterCurtainRound;
  radius: number;
};

export const footerCurtainDefaults: FooterCurtain = {
  mode: "standard",
  round: "jelly",
  radius: 32,
};

// Safe reader: missing or dirty data gives the default.
export function readCurtain(raw: unknown): FooterCurtain {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const d = footerCurtainDefaults;
  const n = typeof r.radius === "number" && Number.isFinite(r.radius) ? r.radius : d.radius;
  const kept = Math.min(footerCurtainRadius.max, Math.max(footerCurtainRadius.min, n));
  return {
    mode: readChoice(r.mode, footerCurtainModes, d.mode),
    round: readChoice(r.round, footerCurtainRounds, d.round),
    radius: Math.round(kept / footerCurtainRadius.step) * footerCurtainRadius.step,
  };
}