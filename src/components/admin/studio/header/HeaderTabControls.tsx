import {
  headerTabClickHints,
  headerTabClickLabels,
  headerTabClicks,
  headerTabEffectHints,
  headerTabEffectLabels,
  headerTabEffects,
  type HeaderTabs,
} from "@/config/header-tabs";
import { Pills } from "../footer/Pills";

type Props = { value: HeaderTabs; onChange: (patch: Partial<HeaderTabs>) => void };

// Hover and click effect of the menu tabs of the header. The inputs have no form name: the studio sends the whole draft.
export function HeaderTabControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-line pt-4">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Menu tabs</span>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Hover</span>
        <Pills
          name="header_tab_effect"
          items={headerTabEffects}
          labels={headerTabEffectLabels}
          value={value.effect}
          onPick={(effect) => onChange({ effect })}
        />
        <p className="text-xs text-ink-soft">{headerTabEffectHints[value.effect]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Click</span>
        <Pills
          name="header_tab_click"
          items={headerTabClicks}
          labels={headerTabClickLabels}
          value={value.click}
          onPick={(click) => onChange({ click })}
        />
        <p className="text-xs text-ink-soft">{headerTabClickHints[value.click]}</p>
      </div>
      <p className="text-xs text-ink-soft">For the page tabs of the header (Home, Projects, and so on).</p>
    </div>
  );
}