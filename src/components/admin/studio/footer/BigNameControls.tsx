import {
  bigNameColorHints,
  bigNameColorLabels,
  bigNameColors,
  bigNameFitHints,
  bigNameFitLabels,
  bigNameFits,
  bigNameFontHints,
  bigNameFontLabels,
  bigNameFonts,
  bigNameShowHints,
  bigNameShowLabels,
  bigNameShows,
  bigNameRevealHints,
  bigNameRevealLabels,
  bigNameReveals,
  bigNameSplitHints,
  bigNameSplitLabels,
  bigNameSplits,
  type BigNameStyle,
} from "@/config/footer-bigname";
import { Pills } from "./Pills";

type Props = { value: BigNameStyle; onChange: (patch: Partial<BigNameStyle>) => void };

// Font, how the name appears, size and color of the big name. Place and Align stay in FooterControls.
export function BigNameControls({ value, onChange }: Props) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Font</span>
        <Pills
          name="bigname_font"
          items={bigNameFonts}
          labels={bigNameFontLabels}
          value={value.font}
          onPick={(font) => onChange({ font })}
        />
        <p className="text-xs text-ink-soft">{bigNameFontHints[value.font]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Appears</span>
        <Pills
          name="bigname_split"
          items={bigNameSplits}
          labels={bigNameSplitLabels}
          value={value.split}
          onPick={(split) => onChange({ split })}
        />
        <p className="text-xs text-ink-soft">{bigNameSplitHints[value.split]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Reveal</span>
        <Pills
          name="bigname_reveal"
          items={bigNameReveals}
          labels={bigNameRevealLabels}
          value={value.reveal}
          onPick={(reveal) => onChange({ reveal })}
        />
        <p className="text-xs text-ink-soft">{bigNameRevealHints[value.reveal]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Size</span>
        <Pills
          name="bigname_fit"
          items={bigNameFits}
          labels={bigNameFitLabels}
          value={value.fit}
          onPick={(fit) => onChange({ fit })}
        />
        <p className="text-xs text-ink-soft">{bigNameFitHints[value.fit]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Visible</span>
        <Pills
          name="bigname_show"
          items={bigNameShows}
          labels={bigNameShowLabels}
          value={value.show}
          onPick={(show) => onChange({ show })}
        />
        <p className="text-xs text-ink-soft">
          {bigNameShowHints[value.show]} The footer fits itself: a smaller part shows, so the footer is shorter and the
          name can be larger.
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Color</span>
        <Pills
          name="bigname_color"
          items={bigNameColors}
          labels={bigNameColorLabels}
          value={value.color}
          onPick={(color) => onChange({ color })}
        />
        <p className="text-xs text-ink-soft">{bigNameColorHints[value.color]}</p>
      </div>
    </>
  );
}