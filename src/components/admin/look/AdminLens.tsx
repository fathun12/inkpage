"use client";

import { useMemo } from "react";
import type { LookMenu } from "@/config/admin-look";
import { lensParams, readCard } from "@/lib/card-style";

// The lens (the warp) of the glass menu: the same SVG filter as the glass cards of Customize (GlassDefs),
// with its own id, so it never clashes with a public page. Only drawn when Refraction is above 0.
// The <svg> must NOT be display:none, or the filter does not run.
const only = {
  r: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  g: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  b: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
};

export function AdminLens({ menu }: { menu: LookMenu }) {
  const { refraction, depth, dispersion, splay } = menu;
  // The map is rebuilt only when one of these four numbers changes, not on every move of the canvas.
  const lens = useMemo(
    () => lensParams(readCard({ kind: "glass", glass: { refraction, depth, dispersion, splay } })),
    [refraction, depth, dispersion, splay],
  );
  if (!lens) return null;
  const map = lens.blur > 0 ? "soft" : "map";

  return (
    <svg width={0} height={0} aria-hidden focusable="false" className="absolute">
      <defs>
        <filter id="al-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage href={lens.map} preserveAspectRatio="none" result="map" />
          {lens.blur > 0 && <feGaussianBlur in="map" stdDeviation={lens.blur} result="soft" />}
          {lens.dispersed ? (
            <>
              <feDisplacementMap in="SourceGraphic" in2={map} scale={lens.red} xChannelSelector="R" yChannelSelector="G" result="dispR" />
              <feColorMatrix in="dispR" type="matrix" values={only.r} result="chanR" />
              <feDisplacementMap in="SourceGraphic" in2={map} scale={lens.green} xChannelSelector="R" yChannelSelector="G" result="dispG" />
              <feColorMatrix in="dispG" type="matrix" values={only.g} result="chanG" />
              <feDisplacementMap in="SourceGraphic" in2={map} scale={lens.blue} xChannelSelector="R" yChannelSelector="G" result="dispB" />
              <feColorMatrix in="dispB" type="matrix" values={only.b} result="chanB" />
              <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
              <feBlend in="rg" in2="chanB" mode="screen" />
            </>
          ) : (
            <feDisplacementMap in="SourceGraphic" in2={map} scale={lens.green} xChannelSelector="R" yChannelSelector="G" />
          )}
        </filter>
      </defs>
    </svg>
  );
}