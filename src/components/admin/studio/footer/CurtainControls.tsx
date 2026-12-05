import {
  footerCurtainModeHints,
  footerCurtainModeLabels,
  footerCurtainModes,
  footerCurtainRadius,
  footerCurtainRoundHints,
  footerCurtainRoundLabels,
  footerCurtainRounds,
  type FooterCurtain,
} from "@/config/footer-curtain";
import { Pills } from "./Pills";

type Props = { value: FooterCurtain; onChange: (patch: Partial<FooterCurtain>) => void };

// Footer motion: Standard or Pinned curtain, and the lower corners of the page above the footer.
export function CurtainControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Footer motion</span>
      <div className="flex flex-col gap-2">
        <Pills
          name="footer_curtain"
          items={footerCurtainModes}
          labels={footerCurtainModeLabels}
          value={value.mode}
          onPick={(mode) => onChange({ mode })}
        />
        <p className="text-xs text-ink-soft">{footerCurtainModeHints[value.mode]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Page corners</span>
        <Pills
          name="footer_curtain_round"
          items={footerCurtainRounds}
          labels={footerCurtainRoundLabels}
          value={value.round}
          onPick={(round) => onChange({ round })}
        />
        <p className="text-xs text-ink-soft">
          {footerCurtainRoundHints[value.round]} Only works with Pinned curtain.
        </p>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="ui_curtain_radius" className="text-xs text-ink-soft">
          Corner size: {value.radius} px
        </label>
        <input
          id="ui_curtain_radius"
          type="range"
          min={footerCurtainRadius.min}
          max={footerCurtainRadius.max}
          step={footerCurtainRadius.step}
          value={value.radius}
          disabled={value.round === "off"}
          onChange={(e) => onChange({ radius: Number(e.target.value) })}
          className="w-full accent-accent disabled:opacity-40"
        />
      </div>
    </div>
  );
}