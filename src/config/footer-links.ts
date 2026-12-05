// Hover effect of the footer links (Explore and Connect). Plain data. Stored inside profiles.site_style.footer.links.
import { readChoice } from "@/config/layout";

// A new effect (Lottie later): add its id here, its file in components\site\footer\link-effects, one line in index.tsx.
export const footerLinkEffects = ["sweep", "scramble", "lottery", "swap"] as const;
export type FooterLinkEffect = (typeof footerLinkEffects)[number];

export const footerLinkEffectLabels: Record<FooterLinkEffect, string> = {
  sweep: "Underline sweep",
  scramble: "Scramble text",
  lottery: "Glyph lottery",
  swap: "Swap text",
};

export const footerLinkEffectHints: Record<FooterLinkEffect, string> = {
  sweep: "A thin line sweeps under the link (the original).",
  scramble: "The letters shuffle, then settle from left to right, and the link turns to the accent color.",
  lottery: "Each letter rolls like a lottery drum, one after the other, and lands on the right letter.",
  swap: "The text rolls up and an identical copy takes its place.",
};

export type FooterLinks = { effect: FooterLinkEffect };

export const footerLinksDefaults: FooterLinks = { effect: "sweep" };

// Safe reader: missing or dirty data gives the default.
export function readFooterLinks(raw: unknown): FooterLinks {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return { effect: readChoice(r.effect, footerLinkEffects, footerLinksDefaults.effect) };
}