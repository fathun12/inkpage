import {
  heroCurtainModeHints,
  heroCurtainModeLabels,
  heroCurtainModes,
  heroCurtainRadius,
  heroCurtainRoundHints,
  heroCurtainRoundLabels,
  heroCurtainRounds,
  type HeroCurtain,
} from "@/config/hero-curtain";
import { Pills } from "../footer/Pills";

type Props = { value: HeroCurtain; onChange: (patch: Partial<HeroCurtain>) => void };

// Hero motion: Standard or Pinned hero, and the top corners of the page that covers it.
export function HeroCurtainControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Hero motion</span>
      <div className="flex flex-col gap-2">
        <Pills
          name="hero_curtain"
          items={heroCurtainModes}
          labels={heroCurtainModeLabels}
          value={value.mode}
          onPick={(mode) => onChange({ mode })}
        />
        <p className="text-xs text-ink-soft">{heroCurtainModeHints[value.mode]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Page corners</span>
        <Pills
          name="hero_curtain_round"
          items={heroCurtainRounds}
          labels={heroCurtainRoundLabels}
          value={value.round}
          onPick={(round) => onChange({ round })}
        />
        <p className="text-xs text-ink-soft">{heroCurtainRoundHints[value.round]} Only works with Pinned hero.</p>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="ui_hero_curtain_radius" className="text-xs text-ink-soft">
          Corner size: {value.radius} px
        </label>
        <input
          id="ui_hero_curtain_radius"
          type="range"
          min={heroCurtainRadius.min}
          max={heroCurtainRadius.max}
          step={heroCurtainRadius.step}
          value={value.radius}
          disabled={value.round === "off"}
          onChange={(e) => onChange({ radius: Number(e.target.value) })}
          className="w-full accent-accent disabled:opacity-40"
        />
      </div>
    </div>
  );
}