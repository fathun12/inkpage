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
    "The footer stays still and the page slides up like a curtain to open it. If the footer is taller than the screen (a phone, a short laptop screen), it falls back to Standard by itself.",
};

// The lower corners of the page above the footer.
export const footerCurtainRounds = ["off", "roll", "stay"] as const;
export type FooterCurtainRound = (typeof footerCurtainRounds)[number];

export const footerCurtainRoundLabels: Record<FooterCurtainRound, string> = {
  off: "Straight",
  roll: "Roll",
  stay: "Stay round",
};

export const footerCurtainRoundHints: Record<FooterCurtainRound, string> = {
  off: "The edge of the page stays straight.",
  roll: "The corners round while the footer opens or closes, and are straight again when it is fully shut or fully open.",
  stay: "The corners round as soon as the footer starts to open, and stay round while it is open.",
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
  round: "roll",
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