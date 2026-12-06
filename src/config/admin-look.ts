// admin-look.ts: the ONE source for how the admin looks (page color, Dot Grid background, menu fill).
// Saved in this browser only (localStorage). The reader never throws. Defaults = the look before this setting existed.
import type { CSSProperties } from "react";
import { hexColor, luminance } from "@/config/background";
import { cardRanges, type Range } from "@/config/card";

export const toneSources = ["primary", "secondary", "tertiary", "custom"] as const;
export type ToneSource = (typeof toneSources)[number];
export const toneLabels: Record<ToneSource, string> = {
  primary: "Primary",
  secondary: "Secondary",
  tertiary: "Tertiary",
  custom: "Custom",
};

// The background: plain, or the Dot Grid (the React Bits Dot Grid, WebGL, see components/admin/look/DotGrid.tsx).
export const bgModes = ["plain", "dots"] as const;
export type BgMode = (typeof bgModes)[number];
export const bgModeLabels: Record<BgMode, string> = { plain: "Plain", dots: "Dot grid" };

export const bgShapes = ["circle", "square"] as const;
export type BgShape = (typeof bgShapes)[number];
export const bgShapeLabels: Record<BgShape, string> = { circle: "Circle", square: "Square" };

export const activeColors = ["ink", "accent"] as const;
export type ActiveColor = (typeof activeColors)[number];
export const activeColorLabels: Record<ActiveColor, string> = { ink: "Ink", accent: "Accent" };

export const menuModes = ["none", "solid", "glass"] as const;
export type MenuMode = (typeof menuModes)[number];
export const menuModeLabels: Record<MenuMode, string> = { none: "None", solid: "Solid", glass: "Glass" };

export const menuPresetIds = ["liquid", "clear", "tinted", "frosted"] as const;
export type MenuPresetId = (typeof menuPresetIds)[number];
export type MenuPreset = MenuPresetId | "custom";
export const menuPresetLabels: Record<MenuPresetId, string> = {
  liquid: "Liquid",
  clear: "Clear",
  tinted: "Tinted",
  frosted: "Frosted",
};

// Space between the menu column and the edge of the glass card (px). admin-look.css reads it as --al-inset.
export const menuInset = { top: 12, right: 8, bottom: 12, left: 12 } as const;

export const lookRanges = {
  size: { min: 2, max: 12, step: 0.5 },
  gap: { min: 8, max: 40, step: 1 },
  base: { min: 5, max: 60, step: 1 },
  prox: { min: 60, max: 300, step: 5 },
  swell: { min: 0, max: 200, step: 5 },
  stretch: { min: 0, max: 100, step: 5 },
  glow: { min: 0, max: 100, step: 5 },
  bounce: { min: 0, max: 100, step: 5 },
  fade: { min: 0, max: 100, step: 5 },
  radius: cardRanges.radius,
  frost: cardRanges.frost,
  tint: cardRanges.opacity,
  vibrancy: cardRanges.vibrancy,
  effect: cardRanges.effect,
} as const;

export type LookBg = {
  color: ToneSource;
  custom: string;
  mode: BgMode;
  size: number; // dot size, px
  gap: number; // px between dots
  shape: BgShape;
  base: number; // strength of a resting dot, % (text color toward the page color)
  active: ActiveColor; // color of a lit dot
  prox: number; // radius of the mouse reaction, px
  swell: number; // how much a lit dot grows, %
  stretch: number; // how long a moving dot stretches, %
  glow: number; // soft halo around a lit dot, %
  bounce: number; // how much the dots spring back, %
  fade: number; // fade at the edges, %
  hover: boolean; // the dots react to the mouse
  shock: boolean; // a click sends a wave
  intro: boolean; // the dots spread from the middle when the page opens
};

type MenuGlass = {
  frost: number;
  tint: number;
  vibrancy: number;
  edge: number;
  inner: number;
  shadow: number;
  refraction: number;
  depth: number;
  dispersion: number;
  splay: number;
};

export type LookMenu = MenuGlass & {
  mode: MenuMode;
  color: ToneSource;
  custom: string;
  preset: MenuPreset;
  radius: number;
};
export type AdminLook = { v: 1; bg: LookBg; menu: LookMenu };

// Glass presets. Liquid = the Liquid Glass panel of your reference (Refraction 100, Depth 59, Dispersion 78, Splay 0),
// but with a small Frost: a big blur wipes small dots away, and then the glass looks solid. Raise Frost for a milky glass.
// Frosted is a heavy blur without a warp. First guesses: tune them in the browser.
export const menuPresets: Record<MenuPresetId, MenuGlass> = {
  liquid: { frost: 3, tint: 6, vibrancy: 140, edge: 60, inner: 25, shadow: 30, refraction: 100, depth: 59, dispersion: 78, splay: 0 },
  clear: { frost: 2, tint: 4, vibrancy: 150, edge: 70, inner: 18, shadow: 22, refraction: 70, depth: 45, dispersion: 30, splay: 10 },
  tinted: { frost: 6, tint: 30, vibrancy: 150, edge: 55, inner: 22, shadow: 28, refraction: 55, depth: 40, dispersion: 20, splay: 15 },
  frosted: { frost: 24, tint: 42, vibrancy: 120, edge: 28, inner: 12, shadow: 20, refraction: 0, depth: 0, dispersion: 0, splay: 0 },
};

// Clicking a preset sets the glass numbers (not the color).
export function menuPreset(p: MenuPresetId): Pick<LookMenu, "preset"> & MenuGlass {
  return { preset: p, ...menuPresets[p] };
}

export const lookDefaults: AdminLook = {
  v: 1,
  bg: {
    color: "primary",
    custom: "#f4f4f6",
    mode: "plain",
    size: 5,
    gap: 18,
    shape: "circle",
    base: 25,
    active: "ink",
    prox: 140,
    swell: 80,
    stretch: 50,
    glow: 50,
    bounce: 60,
    fade: 0,
    hover: true,
    shock: true,
    intro: true,
  },
  menu: {
    mode: "none",
    color: "primary",
    custom: "#ffffff",
    preset: "liquid",
    radius: 20,
    ...menuPresets.liquid,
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

function pickBool(v: unknown, fallback: boolean): boolean {
  return typeof v === "boolean" ? v : fallback;
}

function pickHex(v: unknown, fallback: string): string {
  if (typeof v !== "string" || !hexColor.test(v)) return fallback;
  const h = v.toLowerCase();
  return h.length === 4 ? `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}` : h;
}

// Safe reader: null, wrong types, old values and out-of-range numbers fall back to the defaults.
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
      size: pickNum(bg.size, lookRanges.size, d.bg.size),
      gap: pickNum(bg.gap, lookRanges.gap, d.bg.gap),
      shape: pickEnum(bg.shape, bgShapes, d.bg.shape),
      base: pickNum(bg.base, lookRanges.base, d.bg.base),
      active: pickEnum(bg.active, activeColors, d.bg.active),
      prox: pickNum(bg.prox, lookRanges.prox, d.bg.prox),
      swell: pickNum(bg.swell, lookRanges.swell, d.bg.swell),
      stretch: pickNum(bg.stretch, lookRanges.stretch, d.bg.stretch),
      glow: pickNum(bg.glow, lookRanges.glow, d.bg.glow),
      bounce: pickNum(bg.bounce, lookRanges.bounce, d.bg.bounce),
      fade: pickNum(bg.fade, lookRanges.fade, d.bg.fade),
      hover: pickBool(bg.hover, d.bg.hover),
      shock: pickBool(bg.shock, d.bg.shock),
      intro: pickBool(bg.intro, d.bg.intro),
    },
    menu: {
      mode: pickEnum(m.mode, menuModes, d.menu.mode),
      color: pickEnum(m.color, toneSources, d.menu.color),
      custom: pickHex(m.custom, d.menu.custom),
      preset: pickEnum(m.preset, [...menuPresetIds, "custom"] as const, d.menu.preset),
      radius: pickNum(m.radius, lookRanges.radius, d.menu.radius),
      frost: pickNum(m.frost, lookRanges.frost, d.menu.frost),
      tint: pickNum(m.tint, lookRanges.tint, d.menu.tint),
      vibrancy: pickNum(m.vibrancy, lookRanges.vibrancy, d.menu.vibrancy),
      edge: pickNum(m.edge, lookRanges.effect, d.menu.edge),
      inner: pickNum(m.inner, lookRanges.effect, d.menu.inner),
      shadow: pickNum(m.shadow, lookRanges.effect, d.menu.shadow),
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
  const b = look.bg;
  const m = look.menu;
  const page = toneOf(b.color, b.custom);
  const menu = m.mode === "none" ? page : toneOf(m.color, m.custom);
  const v: Vars = {
    "--al-bg": page.bg,
    "--al-ink": page.ink,
    "--al-m-bg": menu.bg,
    "--al-m-ink": menu.ink,
  };
  if (m.mode === "none") return v;

  v["--al-inset"] = `${menuInset.top}px ${menuInset.right}px ${menuInset.bottom}px ${menuInset.left}px`;
  v["--al-mr"] = `${m.radius}px`;
  v["--al-m-o"] = m.mode === "glass" ? `${m.tint}%` : "100%";

  const parts: string[] = [];
  if (m.mode === "glass") {
    // blur and saturate for every browser; the lens (warp) is added only where it works (see admin-look.css).
    const base = `blur(${m.frost}px) saturate(${m.vibrancy}%)`;
    v["--al-m-bf"] = base;
    if (m.refraction > 0) v["--al-m-bf-lens"] = `${base} url(#al-lens)`;
    if (m.edge > 0) {
      parts.push(`inset 0 0 0 1px color-mix(in srgb, white ${Math.round(m.edge * 0.35)}%, transparent)`);
      parts.push(`inset 0 1px 0 color-mix(in srgb, white ${Math.round(m.edge * 0.6)}%, transparent)`);
    }
    if (m.inner > 0) {
      parts.push(
        `inset 0 0 ${Math.round(m.inner * 0.5)}px color-mix(in srgb, white ${Math.round(m.inner * 0.5)}%, transparent)`,
      );
    }
  }
  if (m.shadow > 0) {
    parts.push(`0 ${Math.round(m.shadow * 0.2)}px ${Math.round(m.shadow * 0.6)}px rgb(0 0 0 / ${(m.shadow * 0.0035).toFixed(3)})`);
  }
  v["--al-m-sh"] = parts.length > 0 ? parts.join(", ") : "none";
  return v;
}