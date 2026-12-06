"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { menuInset, type LookMenu } from "@/config/admin-look";
import { lensTuning } from "@/config/card";

// The lens (the warp) of the glass menu: an SVG filter like the glass cards of Customize (GlassDefs), with its own id.
// Unlike the cards, the bevel at the edge is measured in PIXELS from the real size of the menu card, so a tall and
// narrow menu gets the same even edge on all four sides (like the Liquid Glass reference).
// The map is built once per size and Depth, never per frame. The <svg> must NOT be display:none, or the filter does not run.
const only = {
  r: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  g: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  b: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
};

const FALLBACK = { w: 236, h: 800 }; // used for the first frame, before the menu is measured
const BEVEL_PER_POINT = 0.45; // depth 100 = a bevel of 45 px

const round = (n: number) => Math.round(n * 100) / 100;

// Neutral gray in the middle, a bevel at the four edges. Red moves pixels sideways, green up and down.
function bevelMapUri(wPct: number, hPct: number): string {
  const stop = (offset: number, color: string, opacity: number) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`;
  const grad = (id: string, x1: number, y1: number, x2: number, y2: number, color: string) =>
    `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stop(0, color, 1)}${stop(1, color, 0)}</linearGradient>`;

  let body = "";
  if (wPct > 0) {
    body += `<rect x="0" y="0" width="${wPct}" height="100" fill="url(#l)"/>`;
    body += `<rect x="${round(100 - wPct)}" y="0" width="${wPct}" height="100" fill="url(#r)"/>`;
  }
  if (hPct > 0) {
    body += `<rect x="0" y="0" width="100" height="${hPct}" fill="url(#t)"/>`;
    body += `<rect x="0" y="${round(100 - hPct)}" width="100" height="${hPct}" fill="url(#b)"/>`;
  }
  const defs =
    grad("l", 0, 0, 1, 0, "rgb(255,128,128)") +
    grad("r", 1, 0, 0, 0, "rgb(0,128,128)") +
    grad("t", 0, 0, 0, 1, "rgb(128,255,128)") +
    grad("b", 0, 1, 0, 0, "rgb(128,0,128)");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" preserveAspectRatio="none">` +
    `<defs>${defs}</defs><rect width="100" height="100" fill="rgb(128,128,128)"/>${body}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function AdminLens({ menu, rootRef }: { menu: LookMenu; rootRef: RefObject<HTMLDivElement | null> }) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);

  // The size of the glass card = the menu column minus the space around the card.
  useEffect(() => {
    const aside = rootRef.current?.querySelector(":scope > aside");
    if (!aside) return;
    const measure = () => {
      const r = aside.getBoundingClientRect();
      const w = Math.round(r.width - menuInset.left - menuInset.right);
      const h = Math.round(r.height - menuInset.top - menuInset.bottom);
      if (w > 0 && h > 0) setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(aside);
    return () => ro.disconnect();
  }, [rootRef]);

  const { refraction, depth, dispersion, splay } = menu;
  const w = box?.w ?? FALLBACK.w;
  const h = box?.h ?? FALLBACK.h;

  const map = useMemo(() => {
    const bevel = Math.min(depth * BEVEL_PER_POINT, w / 2, h / 2);
    return bevelMapUri(round((bevel / w) * 100), round((bevel / h) * 100));
  }, [depth, w, h]);

  if (refraction <= 0) return null;
  const base = refraction * lensTuning.scalePerPoint;
  const spread = (dispersion / 100) * lensTuning.maxSpread;
  const blur = round(splay * lensTuning.blurPerPoint);
  const src = blur > 0 ? "soft" : "map";

  return (
    <svg width={0} height={0} aria-hidden focusable="false" className="absolute">
      <defs>
        <filter id="al-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={map} preserveAspectRatio="none" result="map" />
          {blur > 0 && <feGaussianBlur in="map" stdDeviation={blur} result="soft" />}
          {dispersion > 0 ? (
            <>
              <feDisplacementMap in="SourceGraphic" in2={src} scale={round(base * (1 + spread))} xChannelSelector="R" yChannelSelector="G" result="dispR" />
              <feColorMatrix in="dispR" type="matrix" values={only.r} result="chanR" />
              <feDisplacementMap in="SourceGraphic" in2={src} scale={round(base)} xChannelSelector="R" yChannelSelector="G" result="dispG" />
              <feColorMatrix in="dispG" type="matrix" values={only.g} result="chanG" />
              <feDisplacementMap in="SourceGraphic" in2={src} scale={round(base * (1 - spread))} xChannelSelector="R" yChannelSelector="G" result="dispB" />
              <feColorMatrix in="dispB" type="matrix" values={only.b} result="chanB" />
              <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chanB" mode="screen" />
            </>
          ) : (
            <feDisplacementMap in="SourceGraphic" in2={src} scale={round(base)} xChannelSelector="R" yChannelSelector="G" />
          )}
        </filter>
      </defs>
    </svg>
  );
}