// admin-look.ts: the ONE source for how the admin looks (page color, background, menu fill).
// Saved in this browser only (localStorage). The reader never throws. Defaults = the look before this setting existed.
import type { CSSProperties } from "react";
import { hexColor, luminance } from "@/config/background";
import { cardPresetIds, cardRanges, type CardPreset, type GlassPreset, type Range } from "@/config/card";

export const toneSources = ["primary", "secondary", "tertiary", "custom"] as const;
export type ToneSource = (typeof toneSources)[number];
export const toneLabels: Record<ToneSource, string> = {
  primary: "Primary",
  secondary: "Secondary",
  tertiary: "Tertiary",
  custom: "Custom",
};

export const bgModes = ["plain", "dots", "spot", "animated"] as const;
export type BgMode = (typeof bgModes)[number];
export const bgModeLabels: Record<BgMode, string> = {
  plain: "Plain",
  dots: "Dots",
  spot: "Interactive dots",
  animated: "Animated",
};

// The animations are the files of components/site/footer/bg (the registry). New animation: one id and one label here.
export const animIds = ["waves", "flux", "iridescence"] as const;
export type AnimId = (typeof animIds)[number];
export const animLabels: Record<AnimId, string> = { waves: "Waves", flux: "Flux lines", iridescence: "Iridescence" };

export const menuModes = ["none", "solid", "glass"] as const;
export type MenuMode = (typeof menuModes)[number];
export const menuModeLabels: Record<MenuMode, string> = { none: "None", solid: "Solid", glass: "Glass" };

export const lookRanges = {
  gap: { min: 12, max: 40, step: 1 },
  size: { min: 1, max: 3, step: 0.5 },
  radius: cardRanges.radius,
  frost: cardRanges.frost,
  tint: cardRanges.opacity,
  vibrancy: cardRanges.vibrancy,
  effect: cardRanges.effect,
} as const;

export type LookBg = { color: ToneSource; custom: string; mode: BgMode; anim: AnimId; gap: number; size: number };

type MenuGlass = {
  frost: number;
  tint: number;
  vibrancy: number;
  edge: number;
  inner: number;
  refraction: number;
  depth: number;
  dispersion: number;
  splay: number;
};

export type LookMenu = MenuGlass & {
  mode: MenuMode;
  color: ToneSource;
  custom: string;
  preset: CardPreset;
  radius: number;
};
export type AdminLook = { v: 1; bg: LookBg; menu: LookMenu };

// The numbers of each glass preset for the menu. Unlike the cards of Customize, Clear, Regular and Tinted also warp
// what is behind them (Refraction, Depth, Dispersion). Frosted is a heavy blur without a warp.
// First guesses: tune them in the browser, not from theory.
export const menuPresets: Record<GlassPreset, MenuGlass> = {
  clear: { frost: 6, tint: 6, vibrancy: 150, edge: 80, inner: 20, refraction: 35, depth: 45, dispersion: 20, splay: 30 },
  regular: { frost: 14, tint: 14, vibrancy: 160, edge: 70, inner: 30, refraction: 28, depth: 40, dispersion: 12, splay: 30 },
  tinted: { frost: 12, tint: 32, vibrancy: 150, edge: 60, inner: 25, refraction: 22, depth: 35, dispersion: 8, splay: 30 },
  frosted: { frost: 28, tint: 45, vibrancy: 120, edge: 25, inner: 12, refraction: 0, depth: 0, dispersion: 0, splay: 0 },
};

// Clicking a preset sets the glass numbers (not the color).
export function menuPreset(p: GlassPreset): Pick<LookMenu, "preset"> & MenuGlass {
  return { preset: p, ...menuPresets[p] };
}

export const lookDefaults: AdminLook = {
  v: 1,
  bg: { color: "primary", custom: "#f4f4f6", mode: "plain", anim: "waves", gap: 22, size: 1.5 },
  menu: {
    mode: "none",
    color: "primary",
    custom: "#ffffff",
    preset: "regular",
    radius: 20,
    ...menuPresets.regular,
  },
};

function asObject(v: unknown): Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function pickEnum<T extends string>(v: unknown, list: readonly T[], fallback: T): T {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : fallback;
}

function pickNum(v: unknown, r: Range, fallback: number): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return fallback;
  const n = Math.min(r.max, Math.max(r.min, v));
  return Math.round((Math.round((n - r.min) / r.step) * r.step + r.min) * 100) / 100;
}

function pickHex(v: unknown, fallback: string): string {
  if (typeof v !== "string" || !hexColor.test(v)) return fallback;
  const h = v.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}

// Safe reader: null, wrong types and out-of-range numbers fall back to the defaults.
export function readLook(raw: unknown): AdminLook {
  const d = lookDefaults;
  const r = asObject(raw);
  const bg = asObject(r.bg);
  const m = asObject(r.menu);
  return {
    v: 1,
    bg: {
      color: pickEnum(bg.color, toneSources, d.bg.color),
      custom: pickHex(bg.custom, d.bg.custom),
      mode: pickEnum(bg.mode, bgModes, d.bg.mode),
      anim: pickEnum(bg.anim, animIds, d.bg.anim),
      gap: pickNum(bg.gap, lookRanges.gap, d.bg.gap),
      size: pickNum(bg.size, lookRanges.size, d.bg.size),
    },
    menu: {
      mode: pickEnum(m.mode, menuModes, d.menu.mode),
      color: pickEnum(m.color, toneSources, d.menu.color),
      custom: pickHex(m.custom, d.menu.custom),
      preset: pickEnum(m.preset, cardPresetIds, d.menu.preset),
      radius: pickNum(m.radius, lookRanges.radius, d.menu.radius),
      frost: pickNum(m.frost, lookRanges.frost, d.menu.frost),
      tint: pickNum(m.tint, lookRanges.tint, d.menu.tint),
      vibrancy: pickNum(m.vibrancy, lookRanges.vibrancy, d.menu.vibrancy),
      inner: pickNum(m.inner, lookRanges.effect, d.menu.inner),
      edge: pickNum(m.edge, lookRanges.effect, d.menu.edge),
      refraction: pickNum(m.refraction, lookRanges.effect, d.menu.refraction),
      depth: pickNum(m.depth, lookRanges.effect, d.menu.depth),
      dispersion: pickNum(m.dispersion, lookRanges.effect, d.menu.dispersion),
      splay: pickNum(m.splay, lookRanges.effect, d.menu.splay),
    },
  };
}

type Tone = { bg: string; ink: string };

const tokenTones: Record<Exclude<ToneSource, "custom">, Tone> = {
  primary: { bg: "var(--c-bg)", ink: "var(--c-ink)" },
  secondary: { bg: "var(--c-band)", ink: "var(--c-band-ink)" },
  tertiary: { bg: "var(--c-tertiary)", ink: "var(--c-tertiary-ink)" },
};

// A color and the text color that reads on it. Theme colors follow the theme; Custom picks black or white.
export function toneOf(source: ToneSource, custom: string): Tone {
  if (source !== "custom") return tokenTones[source];
  return { bg: custom, ink: luminance(custom) < 0.179 ? "#ffffff" : "#000000" };
}

type Vars = CSSProperties & { [name: `--${string}`]: string };

// CSS variables for the admin frame (AdminLook.tsx). admin-look.css reads them.
export function lookVars(look: AdminLook): CSSProperties {
  const page = toneOf(look.bg.color, look.bg.custom);
  const m = look.menu;
  const menu = m.mode === "none" ? page : toneOf(m.color, m.custom);
  const v: Vars = {
    "--al-bg": page.bg,
    "--al-ink": page.ink,
    "--al-gap": String(look.bg.gap),
    "--al-size": String(look.bg.size),
    "--al-m-bg": menu.bg,
    "--al-m-ink": menu.ink,
  };
  if (m.mode === "none") return v;

  v["--al-mr"] = `${m.radius}px`;
  v["--al-m-o"] = m.mode === "glass" ? `${m.tint}%` : "100%";
  if (m.mode === "glass") {
    // blur and saturate for every browser; the lens (warp) is added only where it works (see admin-look.css).
    const base = `blur(${m.frost}px) saturate(${m.vibrancy}%)`;
    v["--al-m-bf"] = base;
    if (m.refraction > 0) v["--al-m-bf-lens"] = `${base} url(#al-lens)`;
    const parts: string[] = [];
    if (m.edge > 0) parts.push(`inset 0 1px 0 color-mix(in srgb, white ${Math.round(m.edge * 0.7)}%, transparent)`);
    if (m.inner > 0) {
      parts.push(
        `inset 0 0 ${Math.round(m.inner * 0.4)}px color-mix(in srgb, white ${Math.round(m.inner * 0.6)}%, transparent)`,
      );
    }
    if (parts.length > 0) v["--al-m-inner"] = parts.join(", ");
  }
  return v;
}