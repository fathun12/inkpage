"use client";

import { useSyncExternalStore } from "react";
import { PanelFrame } from "@/components/admin/panel/PanelBlock";
import {
  activeColorLabels,
  activeColors,
  bgModeLabels,
  bgModes,
  bgShapeLabels,
  bgShapes,
  lookDefaults,
  lookRanges,
  menuModeLabels,
  menuModes,
  menuPreset,
  menuPresetIds,
  menuPresetLabels,
  type AdminLook,
} from "@/config/admin-look";
import { Pills, Slider, ToneSwatches } from "./LookControls";
import { getLook, resetLook, subscribeLook, updateLook } from "./look-store";

const onOff = ["on", "off"] as const;
const onOffLabels = { on: "On", off: "Off" };

// The settings of how the admin looks. Every change shows at once on the real admin and is kept in this browser.
export function LookPanel() {
  const look = useSyncExternalStore(subscribeLook, getLook, () => lookDefaults);
  const { bg, menu } = look;
  const setBg = (patch: Partial<AdminLook["bg"]>) => updateLook((l) => ({ ...l, bg: { ...l.bg, ...patch } }));
  const setMenu = (patch: Partial<AdminLook["menu"]>) => updateLook((l) => ({ ...l, menu: { ...l.menu, ...patch } }));
  // Moving a glass slider leaves the preset: the numbers are now your own.
  const tune = (patch: Partial<AdminLook["menu"]>) => setMenu({ ...patch, preset: "custom" });
  const dots = bg.mode === "dots";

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
        <p className="lk-hint">The dots and the text on the page follow this color.</p>
      </section>

      <section className="lk-sec">
        <h3 className="lk-title">Background</h3>
        <Pills label="Background" value={bg.mode} options={bgModes} labels={bgModeLabels} onChange={(mode) => setBg({ mode })} />
        {dots && (
          <>
            <Pills label="Dot shape" value={bg.shape} options={bgShapes} labels={bgShapeLabels} onChange={(shape) => setBg({ shape })} />
            <Slider label="Dot size" range={lookRanges.size} value={bg.size} unit="px" onChange={(size) => setBg({ size })} />
            <Slider label="Gap" range={lookRanges.gap} value={bg.gap} unit="px" onChange={(gap) => setBg({ gap })} />
            <Slider label="Dot strength" range={lookRanges.base} value={bg.base} unit="%" onChange={(base) => setBg({ base })} />
            <Slider label="Edge fade" range={lookRanges.fade} value={bg.fade} onChange={(fade) => setBg({ fade })} />
            <Pills label="Lit dot color" value={bg.active} options={activeColors} labels={activeColorLabels} onChange={(active) => setBg({ active })} />
            <h3 className="lk-title">Mouse reaction</h3>
            <Pills label="The dots react to the mouse" value={bg.hover ? "on" : "off"} options={onOff} labels={onOffLabels} onChange={(v) => setBg({ hover: v === "on" })} />
            <Slider label="Reach" range={lookRanges.prox} value={bg.prox} unit="px" onChange={(prox) => setBg({ prox })} />
            <Slider label="Swell" range={lookRanges.swell} value={bg.swell} unit="%" onChange={(swell) => setBg({ swell })} />
            <Slider label="Stretch" range={lookRanges.stretch} value={bg.stretch} onChange={(stretch) => setBg({ stretch })} />
            <Slider label="Glow" range={lookRanges.glow} value={bg.glow} onChange={(glow) => setBg({ glow })} />
            <Slider label="Bounce" range={lookRanges.bounce} value={bg.bounce} onChange={(bounce) => setBg({ bounce })} />
            <h3 className="lk-title">Click wave</h3>
            <Pills label="A click sends a wave" value={bg.shock ? "on" : "off"} options={onOff} labels={onOffLabels} onChange={(v) => setBg({ shock: v === "on" })} />
            <h3 className="lk-title">Intro</h3>
            <Pills label="The dots spread from the middle" value={bg.intro ? "on" : "off"} options={onOff} labels={onOffLabels} onChange={(v) => setBg({ intro: v === "on" })} />
            <p className="lk-hint">
              The Dot Grid of React Bits. It sleeps when the dots are still, when the tab is hidden and when it is off the
              screen. Reduced motion turns the movement off. The intro starts the next time the page opens.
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
        {menu.mode === "solid" && (
          <Slider label="Shadow" range={lookRanges.effect} value={menu.shadow} onChange={(shadow) => setMenu({ shadow })} />
        )}
        {menu.mode === "glass" && (
          <>
            <Pills
              label="Glass preset"
              value={menu.preset}
              options={menuPresetIds}
              labels={menuPresetLabels}
              onChange={(p) => setMenu(menuPreset(p))}
            />
            <Slider label="Refraction" range={lookRanges.effect} value={menu.refraction} onChange={(refraction) => tune({ refraction })} />
            <Slider label="Depth" range={lookRanges.effect} value={menu.depth} onChange={(depth) => tune({ depth })} />
            <Slider label="Dispersion" range={lookRanges.effect} value={menu.dispersion} onChange={(dispersion) => tune({ dispersion })} />
            <Slider label="Frost" range={lookRanges.frost} value={menu.frost} unit="px" onChange={(frost) => tune({ frost })} />
            <Slider label="Splay" range={lookRanges.effect} value={menu.splay} onChange={(splay) => tune({ splay })} />
            <Slider label="Inner shadow" range={lookRanges.effect} value={menu.inner} onChange={(inner) => tune({ inner })} />
            <Slider label="Shadow" range={lookRanges.effect} value={menu.shadow} onChange={(shadow) => tune({ shadow })} />
            <p className="lk-hint">
              Glass bends and blurs what is behind the menu, so choose Dot grid to see it. A big Frost blurs the dots away
              and the glass looks solid: keep Frost small for a clear glass. The bending runs in Chrome and Edge (other
              browsers keep the blur). Dispersion splits the colors and costs a little more; 0 is the lightest.
            </p>
          </>
        )}
        {menu.mode !== "none" && <p className="lk-hint">The menu card shows from 768 px wide.</p>}
      </section>

      <p className="lk-hint">Saved in this browser only, as you change it.</p>
    </PanelFrame>
  );
}