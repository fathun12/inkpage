// Menu tabs of the header (Customize, Bars & footer, Top bar, Menu tabs): hover effect and click effect.
// Plain data. Stored inside profiles.site_style.topBar.tabs. readHeaderTabs never throws.
import { footerLinkEffectHints, footerLinkEffectLabels, footerLinkEffects } from "@/config/footer-links";
import { readChoice } from "@/config/layout";

// Hover: "none" = the tab only gets brighter (the original). The others are the same effects as the footer links.
export const headerTabEffects = ["none", ...footerLinkEffects] as const;
export type HeaderTabEffect = (typeof headerTabEffects)[number];

export const headerTabEffectLabels: Record<HeaderTabEffect, string> = {
  none: "Brighten (original)",
  ...footerLinkEffectLabels,
};

export const headerTabEffectHints: Record<HeaderTabEffect, string> = {
  none: "The tab only gets brighter under the pointer (the original).",
  ...footerLinkEffectHints,
};

// Click: Jelly = the text squashes when pressed and springs back with a soft wobble when let go.
export const headerTabClicks = ["none", "jelly"] as const;
export type HeaderTabClick = (typeof headerTabClicks)[number];

export const headerTabClickLabels: Record<HeaderTabClick, string> = { none: "None (original)", jelly: "Jelly" };

export const headerTabClickHints: Record<HeaderTabClick, string> = {
  none: "Nothing moves when a tab is clicked (the original).",
  jelly: "The text of the tab squashes when pressed and springs back with a soft wobble. Only the text moves.",
};

export type HeaderTabs = { effect: HeaderTabEffect; click: HeaderTabClick };

// The defaults are the original look.
export const headerTabsDefaults: HeaderTabs = { effect: "none", click: "none" };

// Safe reader: missing or dirty data gives the default.
export function readHeaderTabs(raw: unknown): HeaderTabs {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return {
    effect: readChoice(r.effect, headerTabEffects, headerTabsDefaults.effect),
    click: readChoice(r.click, headerTabClicks, headerTabsDefaults.click),
  };
}