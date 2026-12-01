"use client";

import { Field } from "@/components/ui/Field";
import {
  clampShift,
  spAlignHints,
  spAlignLabels,
  spAligns,
  spChangeHints,
  spChangeLabels,
  spChanges,
  spDesignGuide,
  spFontStyleHints,
  spFontStyleLabels,
  spFontStyles,
  spLevelLabels,
  spLevels,
  spPositionLabels,
  spShiftLabel,
  spShiftRange,
  spSizeLabels,
  spSizes,
  spWidthHints,
  spWidthLabels,
  spWidths,
  type SiteTextStyle,
  type SpLevel,
  type SpLevelStyle,
  type SpPosition,
} from "@/config/site-page-text";
import { Choice, FontSelect } from "./GithubControls";

const colorInput = "ink-border h-10 w-20 cursor-pointer rounded-md bg-surface p-1";
const label = "font-mono text-[11px] uppercase tracking-widest text-ink-soft";

// A 3 x 3 picker. The top left cell is the label (your name), so it cannot be chosen.
const cells: (SpPosition | null)[] = [
  null,
  "top-center",
  "top-right",
  "middle-left",
  "center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

function PositionPicker({
  title,
  value,
  onPick,
}: {
  title: string;
  value: SpPosition;
  onPick: (p: SpPosition) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-ink-soft">{title}</span>
      <div role="group" aria-label={title} className="grid w-44 grid-cols-3 gap-1">
        {cells.map((cell, i) =>
          cell === null ? (
            <div
              key={i}
              aria-hidden
              className="flex h-10 items-center justify-center border border-dashed border-line font-mono text-[9px] uppercase tracking-wider text-ink-soft"
            >
              Label
            </div>
          ) : (
            <label
              key={cell}
              title={spPositionLabels[cell]}
              className="ink-border flex h-10 cursor-pointer items-center justify-center rounded-sm has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink"
            >
              <input type="radio" value={cell} checked={value === cell} onChange={() => onPick(cell)} className="sr-only" />
              <span aria-hidden className="size-2 bg-current" />
              <span className="sr-only">{spPositionLabels[cell]}</span>
            </label>
          ),
        )}
      </div>
      <p className="text-xs text-ink-soft">
        {spPositionLabels[value]}. Top left is not offered: the label (your name) sits there.
      </p>
    </div>
  );
}

function ShiftSlider({
  id,
  pos,
  value,
  onChange,
}: {
  id: string;
  pos: SpPosition;
  value: number;
  onChange: (n: number) => void;
}) {
  const range = spShiftRange(pos);
  const now = clampShift(pos, value);
  const hint =
    range.min === 0
      ? "From the top it can only move down. The strip is cut into 12 equal rows."
      : range.max === 0
        ? "From the bottom it can only move up. The strip is cut into 12 equal rows."
        : "It moves in steps of one row. The strip is cut into 12 equal rows.";
  return (
    <Field label={`Move: ${spShiftLabel(now)}`} htmlFor={id} hint={`${hint} Turn on the guides to see the rows.`}>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={1}
        value={now}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent"
      />
    </Field>
  );
}

function LevelControls({
  level,
  value,
  onChange,
}: {
  level: SpLevel;
  value: SpLevelStyle;
  onChange: (v: SpLevelStyle) => void;
}) {
  const id = `ui_sp_${level}`;
  return (
    <div className="flex flex-col gap-4 border-t border-line pt-4">
      <span className={label}>{spLevelLabels[level]}</span>
      <Field label="Color" htmlFor={`${id}_color`}>
        <input
          id={`${id}_color`}
          type="color"
          value={value.color}
          onChange={(e) => onChange({ ...value, color: e.target.value })}
          className={colorInput}
        />
      </Field>
      <FontSelect
        id={`${id}_font`}
        label="Font"
        value={value.font}
        hint={`Default is the ${level === "h3" ? "body" : "heading"} font of the site.`}
        onPick={(font) => onChange({ ...value, font })}
      />
      <Choice
        label="Size"
        list={spSizes}
        labels={spSizeLabels}
        value={value.size}
        onPick={(size) => onChange({ ...value, size })}
      />
      <Choice
        label="Style"
        list={spFontStyles}
        labels={spFontStyleLabels}
        value={value.face}
        hint={spFontStyleHints[value.face]}
        onPick={(face) => onChange({ ...value, face })}
      />
    </div>
  );
}

type Props = {
  value: SiteTextStyle;
  onChange: (value: SiteTextStyle) => void;
  guides?: boolean;
  onGuides?: (value: boolean) => void;
};

// The look of the text and the buttons on the site-page. The words are written in Pages, Shop tab.
// No control has a name: the studio sends the whole draft as one hidden input.
export function SitePageTextControls({ value, onChange, guides, onGuides }: Props) {
  const set = (patch: Partial<SiteTextStyle>) => onChange({ ...value, ...patch });
  const together = value.pos === value.btnPos;

  return (
    <div className="flex flex-col gap-4 border-t border-line pt-4">
      <span className={label}>Text and buttons on the site-page</span>
      <p className="text-xs text-ink-soft">
        The words and the buttons are written in Pages, Shop tab, Site-page text and buttons. Nothing shows until you
        write them, and the site-page needs a media.
      </p>
      {onGuides && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={Boolean(guides)}
            onChange={(e) => onGuides(e.target.checked)}
            className="accent-accent"
          />
          Show guides in the preview (never saved, never on the website)
        </label>
      )}

      {spLevels.map((level) => (
        <LevelControls key={level} level={level} value={value[level]} onChange={(v) => set({ [level]: v })} />
      ))}

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <span className={label}>Text place</span>
        <Choice
          label="Alignment"
          list={spAligns}
          labels={spAlignLabels}
          value={value.align}
          hint={spAlignHints[value.align]}
          onPick={(align) => set({ align })}
        />
        <PositionPicker
          title="Place of the text"
          value={value.pos}
          onPick={(pos) => set({ pos, dy: clampShift(pos, value.dy) })}
        />
        <ShiftSlider id="ui_sp_dy" pos={value.pos} value={value.dy} onChange={(dy) => set({ dy })} />
        <Choice
          label="Width of the text"
          list={spWidths}
          labels={spWidthLabels}
          value={value.width}
          hint={`${spWidthHints[value.width]} The frame is the Wide column of the Shop page.`}
          onPick={(width) => set({ width })}
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <span className={label}>Several texts</span>
        <Choice
          label="Change with"
          list={spChanges}
          labels={spChangeLabels}
          value={value.change}
          hint={`${spChangeHints[value.change]} It only matters when you write two or more texts in Pages. The time per text is the Time per slide of the Hero.`}
          onPick={(change) => set({ change })}
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <span className={label}>Buttons</span>
        <PositionPicker
          title="Place of the buttons"
          value={value.btnPos}
          onPick={(btnPos) => set({ btnPos, btnDy: clampShift(btnPos, value.btnDy) })}
        />
        {together ? (
          <p className="text-xs text-ink-soft">
            Same place as the text: the buttons sit under the text and move with it. Pick another place to move them
            apart.
          </p>
        ) : (
          <ShiftSlider id="ui_sp_btn_dy" pos={value.btnPos} value={value.btnDy} onChange={(btnDy) => set({ btnDy })} />
        )}
        <Field label="Button color" htmlFor="ui_sp_btn_color" hint="The text of the button turns black or white by itself.">
          <input
            id="ui_sp_btn_color"
            type="color"
            value={value.btnColor}
            onChange={(e) => set({ btnColor: e.target.value })}
            className={colorInput}
          />
        </Field>
      </div>

      <details className="ink-border rounded-md">
        <summary className="cursor-pointer list-none px-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
          Design guide (sizes for making the media)
        </summary>
        <ul className="flex flex-col gap-2 px-3 pb-3 text-xs text-ink-soft">
          {spDesignGuide.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}