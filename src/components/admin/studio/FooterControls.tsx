import {
  footerAlignLabels,
  footerAligns,
  footerBandModeHints,
  footerBandModeLabels,
  footerBandModes,
  footerBandSizeLabels,
  footerBandSizes,
  footerBandSpace,
  footerBlockLabels,
  footerBrandSpotHints,
  footerBrandSpotLabels,
  footerBrandSpots,
  footerModeHints,
  footerModeLabels,
  footerModes,
  footerShift,
  footerSlotLabels,
  footerSlots,
  type FooterAlign,
  type FooterBand,
  type FooterBlock,
  type FooterSlot,
  type FooterStyle,
} from "@/config/footer-style";
import {
  topBarItemLabels,
  topBarMotionHints,
  topBarMotionLabels,
  topBarMotions,
  topBarRanges,
  type TopBarItem,
} from "@/config/topbar-style";
import { BigNameControls } from "./footer/BigNameControls";
import { BackgroundControls } from "./footer/BackgroundControls";
import { CurtainControls } from "./footer/CurtainControls";
import { LinkControls } from "./footer/LinkControls";
import { TextControls } from "./footer/TextControls";
import { Pills } from "./footer/Pills";

type Props = { value: FooterStyle; onChange: (patch: Partial<FooterStyle>) => void };
type BandProps = { value: FooterBand; onChange: (patch: Partial<FooterBand>) => void };

const small =
  "border border-line px-2 py-1 font-mono text-[11px] uppercase tracking-widest hover:border-ink disabled:opacity-40";

// Settings of the footer: Centered or Full width, the order, column, alignment and height of Note, Explore and
// Connect, and the place of the big name. The inputs have no form name: the studio sends the whole draft.
export function FooterControls({ value, onChange }: Props) {
  function move(index: number, dir: -1 | 1) {
    const next = [...value.order];
    const to = index + dir;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    onChange({ order: next });
  }
  const align = (block: FooterBlock, a: FooterAlign) => onChange({ align: { ...value.align, [block]: a } });
  const slot = (block: FooterBlock, s: FooterSlot) => onChange({ slot: { ...value.slot, [block]: s } });
  const shift = (block: FooterBlock, n: number) => onChange({ shift: { ...value.shift, [block]: n } });

  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Mode</span>
        <Pills
          name="footer_mode"
          items={footerModes}
          labels={footerModeLabels}
          value={value.mode}
          onPick={(m) => onChange({ mode: m })}
        />
        <p className="text-xs text-ink-soft">{footerModeHints[value.mode]}</p>
      </div>

      <CurtainControls
        value={value.curtain}
        onChange={(patch) => onChange({ curtain: { ...value.curtain, ...patch } })}
      />

      <BackgroundControls value={value.bg} onChange={(patch) => onChange({ bg: { ...value.bg, ...patch } })} />

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Columns</span>
        <p className="text-xs text-ink-soft">
          Pick the column of each block (Left, Middle or Right). Blocks in the same column are stacked, in the order
          below. Move down pushes a block lower (minus pushes it higher). A block with nothing to show stays hidden.
        </p>
        {value.order.map((block, i) => (
          <div key={block} className="ink-border flex flex-col gap-3 rounded-md p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">
                {i + 1} · {footerBlockLabels[block]}
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label={`Move ${footerBlockLabels[block]} earlier`}
                  className={small}
                >
                  Up
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === value.order.length - 1}
                  aria-label={`Move ${footerBlockLabels[block]} later`}
                  className={small}
                >
                  Down
                </button>
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-ink-soft">Column</span>
              <Pills
                name={`footer_slot_${block}`}
                items={footerSlots}
                labels={footerSlotLabels}
                value={value.slot[block]}
                onPick={(s) => slot(block, s)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor={`ui_footer_shift_${block}`} className="text-xs text-ink-soft">
                Move down: {value.shift[block] === 0 ? "Normal" : `${value.shift[block] > 0 ? "+" : ""}${value.shift[block]} rem`}
              </label>
              <input
                id={`ui_footer_shift_${block}`}
                type="range"
                min={footerShift.min}
                max={footerShift.max}
                step={footerShift.step}
                value={value.shift[block]}
                onChange={(e) => shift(block, Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-ink-soft">Text leans</span>
              <Pills
                name={`footer_${block}`}
                items={footerAligns}
                labels={footerAlignLabels}
                value={value.align[block]}
                onPick={(a) => align(block, a)}
              />
            </div>
          </div>
        ))}
      </div>

      <TextControls
        value={value.text}
        onChange={(patch) => onChange({ text: { ...value.text, ...patch } })}
      />

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">The big name</span>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Place</span>
          <Pills
            name="footer_brand_spot"
            items={footerBrandSpots}
            labels={footerBrandSpotLabels}
            value={value.brandSpot}
            onPick={(s) => onChange({ brandSpot: s })}
          />
          <p className="text-xs text-ink-soft">{footerBrandSpotHints[value.brandSpot]}</p>
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Align</span>
          <Pills
            name="footer_brand"
            items={footerAligns}
            labels={footerAlignLabels}
            value={value.brandAlign}
            onPick={(a) => onChange({ brandAlign: a })}
          />
        </div>
        <BigNameControls
          value={value.bigName}
          onChange={(patch) => onChange({ bigName: { ...value.bigName, ...patch } })}
        />
      </div>

      <LinkControls
        value={value.links}
        onChange={(patch) => onChange({ links: { ...value.links, ...patch } })}
      />
    </>
  );
}

// Settings of the thin black band under the footer (its own Section in the studio): width, text size,
// height, which of Clock, Countdown and News show, their order, and how the news changes.
export function BandControls({ value, onChange }: BandProps) {
  const showBand = (item: TopBarItem, on: boolean) => onChange({ show: { ...value.show, [item]: on } });
  function moveBand(index: number, dir: -1 | 1) {
    const next = [...value.order];
    const to = index + dir;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    onChange({ order: next });
  }

  return (
    <>
      <p className="text-xs text-ink-soft">
        The thin black band under the footer: copyright, news, color mode and back to top. The clock, the countdown
        and the news change one after another in the same place.
      </p>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Width</span>
        <Pills
          name="band_mode"
          items={footerBandModes}
          labels={footerBandModeLabels}
          value={value.mode}
          onPick={(m) => onChange({ mode: m })}
        />
        <p className="text-xs text-ink-soft">{footerBandModeHints[value.mode]}</p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Text size</span>
        <Pills
          name="band_size"
          items={footerBandSizes}
          labels={footerBandSizeLabels}
          value={value.size}
          onPick={(s) => onChange({ size: s })}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="ui_band_space" className="text-xs text-ink-soft">
          Height: {value.space === 0 ? "Normal" : `${value.space > 0 ? "+" : ""}${value.space} rem`}
        </label>
        <input
          id="ui_band_space"
          type="range"
          min={footerBandSpace.min}
          max={footerBandSpace.max}
          step={footerBandSpace.step}
          value={value.space}
          onChange={(e) => onChange({ space: Number(e.target.value) })}
          className="w-full accent-accent"
        />
        <p className="text-xs text-ink-soft">Extra space above and below the text. Minus makes the band thinner.</p>
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Parts</span>
        <p className="text-xs text-ink-soft">
          Untick a part to hide it. The parts change one after another, in this order. The clock also needs Show clock
          in Pages. The countdown disappears by itself when its time has come.
        </p>
        {value.order.map((item, i) => (
          <div key={item} className="ink-border flex items-center justify-between gap-2 rounded-md p-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={value.show[item]}
                onChange={(e) => showBand(item, e.target.checked)}
                className="accent-accent"
              />
              {i + 1} · {topBarItemLabels[item]}
            </label>
            <span className="flex gap-2">
              <button
                type="button"
                onClick={() => moveBand(i, -1)}
                disabled={i === 0}
                aria-label={`Move ${topBarItemLabels[item]} earlier`}
                className={small}
              >
                Earlier
              </button>
              <button
                type="button"
                onClick={() => moveBand(i, 1)}
                disabled={i === value.order.length - 1}
                aria-label={`Move ${topBarItemLabels[item]} later`}
                className={small}
              >
                Later
              </button>
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">News motion</span>
        <div className="flex flex-col gap-2">
          <Pills
            name="band_motion"
            items={topBarMotions}
            labels={topBarMotionLabels}
            value={value.motion}
            onPick={(m) => onChange({ motion: m })}
          />
          <p className="text-xs text-ink-soft">{topBarMotionHints[value.motion]}</p>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="ui_band_ms" className="text-xs text-ink-soft">
            Speed of the change: {value.ms} ms
          </label>
          <input
            id="ui_band_ms"
            type="range"
            min={topBarRanges.ms.min}
            max={topBarRanges.ms.max}
            step={topBarRanges.ms.step}
            value={value.ms}
            onChange={(e) => onChange({ ms: Number(e.target.value) })}
            className="w-full accent-accent"
          />
          <p className="text-xs text-ink-soft">A smaller number is faster.</p>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="ui_band_seconds" className="text-xs text-ink-soft">
            Time per line: {value.seconds === 0 ? "Same as the Hero" : `${value.seconds} s`}
          </label>
          <input
            id="ui_band_seconds"
            type="range"
            min={topBarRanges.seconds.min}
            max={topBarRanges.seconds.max}
            step={topBarRanges.seconds.step}
            value={value.seconds}
            onChange={(e) => onChange({ seconds: Number(e.target.value) })}
            className="w-full accent-accent"
          />
        </div>
      </div>
    </>
  );
}