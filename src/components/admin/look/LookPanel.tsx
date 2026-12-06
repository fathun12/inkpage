"use client";

import { useSyncExternalStore } from "react";
import { PanelFrame } from "@/components/admin/panel/PanelBlock";
import {
  animIds,
  animLabels,
  bgModeLabels,
  bgModes,
  lookDefaults,
  lookRanges,
  menuModeLabels,
  menuModes,
  menuPreset,
  type AdminLook,
} from "@/config/admin-look";
import { cardPresetLabels, cardPresets } from "@/config/card";
import { Pills, Slider, ToneSwatches } from "./LookControls";
import { getLook, resetLook, subscribeLook, updateLook } from "./look-store";

// The settings of how the admin looks. Every change shows at once on the real admin and is kept in this browser.
export function LookPanel() {
  const look = useSyncExternalStore(subscribeLook, getLook, () => lookDefaults);
  const { bg, menu } = look;
  const setBg = (patch: Partial<AdminLook["bg"]>) => updateLook((l) => ({ ...l, bg: { ...l.bg, ...patch } }));
  const setMenu = (patch: Partial<AdminLook["menu"]>) => updateLook((l) => ({ ...l, menu: { ...l.menu, ...patch } }));
  // Moving a glass slider leaves the preset: the numbers are now your own.
  const tune = (patch: Partial<AdminLook["menu"]>) => setMenu({ ...patch, preset: "custom" });
  const dots = bg.mode === "dots" || bg.mode === "spot";

  return (
    <PanelFrame
      title="Appearance"
      panelId="look"
      headRight={
        <button type="button" className="lk-reset" onClick={resetLook}>
          Reset
        </button>
      }
    >
      <section className="lk-sec">
        <h3 className="lk-title">Page color</h3>
        <ToneSwatches
          label="Page color"
          value={bg.color}
          custom={bg.custom}
          onPick={(color) => setBg({ color })}
          onCustom={(custom) => setBg({ custom })}
        />
        <p className="lk-hint">The dots, the animation and the text on the page follow this color.</p>
      </section>

      <section className="lk-sec">
        <h3 className="lk-title">Background</h3>
        <Pills label="Background" value={bg.mode} options={bgModes} labels={bgModeLabels} onChange={(mode) => setBg({ mode })} />
        {dots && (
          <>
            <Slider label="Gap" range={lookRanges.gap} value={bg.gap} unit="px" onChange={(gap) => setBg({ gap })} />
            <Slider label="Dot size" range={lookRanges.size} value={bg.size} unit="px" onChange={(size) => setBg({ size })} />
          </>
        )}
        {bg.mode === "spot" && <p className="lk-hint">Dots light up near the mouse. Mouse only; touch screens show plain dots.</p>}
        {bg.mode === "animated" && (
          <>
            <Pills label="Animation" value={bg.anim} options={animIds} labels={animLabels} onChange={(anim) => setBg({ anim })} />
            <p className="lk-hint">
              The same animations as the hero and the footer. It reacts to the mouse, pauses on a hidden tab and stays off
              with reduced motion.
            </p>
          </>
        )}
      </section>

      <section className="lk-sec">
        <h3 className="lk-title">Menu background</h3>
        <Pills label="Menu background" value={menu.mode} options={menuModes} labels={menuModeLabels} onChange={(mode) => setMenu({ mode })} />
        {menu.mode !== "none" && (
          <>
            <ToneSwatches
              label="Menu color"
              value={menu.color}
              custom={menu.custom}
              onPick={(color) => setMenu({ color })}
              onCustom={(custom) => setMenu({ custom })}
            />
            <Slider label="Corner radius" range={lookRanges.radius} value={menu.radius} unit="px" onChange={(radius) => setMenu({ radius })} />
          </>
        )}
        {menu.mode === "glass" && (
          <>
            <Pills
              label="Glass preset"
              value={menu.preset}
              options={cardPresets}
              labels={cardPresetLabels}
              onChange={(p) => setMenu(menuPreset(p))}
            />
            <Slider label="Frost" range={lookRanges.frost} value={menu.frost} unit="px" onChange={(frost) => tune({ frost })} />
            <Slider label="Tint" range={lookRanges.tint} value={menu.tint} unit="%" onChange={(tint) => tune({ tint })} />
            <Slider label="Vibrancy" range={lookRanges.vibrancy} value={menu.vibrancy} unit="%" onChange={(vibrancy) => tune({ vibrancy })} />
            <Slider label="Refraction (warp)" range={lookRanges.effect} value={menu.refraction} onChange={(refraction) => tune({ refraction })} />
            <Slider label="Depth (edge bevel)" range={lookRanges.effect} value={menu.depth} onChange={(depth) => tune({ depth })} />
            <Slider label="Dispersion (color split)" range={lookRanges.effect} value={menu.dispersion} onChange={(dispersion) => tune({ dispersion })} />
            <Slider label="Splay (soft edge)" range={lookRanges.effect} value={menu.splay} onChange={(splay) => tune({ splay })} />
            <Slider label="Inner shadow" range={lookRanges.effect} value={menu.inner} onChange={(inner) => tune({ inner })} />
            <Slider label="Edge light" range={lookRanges.effect} value={menu.edge} onChange={(edge) => tune({ edge })} />
            <p className="lk-hint">
              Glass blurs and bends what is behind the menu, so it shows best over Animated. The warp runs in Chrome and
              Edge; other browsers keep the blur.
            </p>
          </>
        )}
        {menu.mode !== "none" && <p className="lk-hint">The menu card shows from 768 px wide.</p>}
      </section>

      <p className="lk-hint">Saved in this browser only, as you change it.</p>
    </PanelFrame>
  );
}