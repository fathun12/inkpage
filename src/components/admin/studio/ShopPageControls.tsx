"use client";

import { Field } from "@/components/ui/Field";
import {
  sectionSpace,
  sectionSurfaceHints,
  sectionSurfaceLabels,
  sectionSurfaces,
  type SectionSetting,
} from "@/config/layout";
import {
  shopBannerHeight,
  shopNewInCount,
  shopSiteHeight,
  shopWidthHints,
  shopWidthLabels,
  shopWidthLive,
  shopWidths,
  type ShopPageStyle,
  type ShopSectionId,
} from "@/config/shop-page-style";
import { TopBarControls } from "./TopBarControls";

const pill =
  "ink-border cursor-pointer rounded-full px-3 py-1.5 text-sm has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

type Props = {
  id: ShopSectionId;
  value: ShopPageStyle;
  onChange: (patch: Partial<ShopPageStyle>) => void;
};

// The settings of ONE section of the Shop page. No control has a name: the studio sends the whole draft as one hidden input.
export function ShopSectionControls({ id, value, onChange }: Props) {
  const setting = value.sections[id];
  const width = value.widths[id];
  const set = (patch: Partial<SectionSetting>) =>
    onChange({ sections: { ...value.sections, [id]: { ...setting, ...patch } } });

  const show = (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        checked={!setting.hidden}
        onChange={(e) => set({ hidden: !e.target.checked })}
        className="accent-accent"
      />
      Show
    </label>
  );

  if (id === "bar") {
    return (
      <div className="flex flex-col gap-4">
        {show}
        <TopBarControls
          value={value.bar}
          onChange={(patch) => onChange({ bar: { ...value.bar, ...patch } })}
          idPrefix="ui_shopbar"
        />
        <p className="text-xs text-ink-soft">
          Countdown here is the event written in Pages, Shop tab, News bar. The clock also needs the clock tick there.
          While nothing is written there, the Shop page shows the news bar of Home.
        </p>
      </div>
    );
  }

  if (id === "banner") {
    return (
      <div className="flex flex-col gap-4">
        {show}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Width</span>
          <div className="flex flex-wrap gap-2">
            {shopWidths.map((w) => (
              <label key={w} className={pill}>
                <input
                  type="radio"
                  value={w}
                  checked={width === w}
                  onChange={() => onChange({ widths: { ...value.widths, [id]: w } })}
                  className="sr-only"
                />
                {shopWidthLabels[w]}
              </label>
            ))}
          </div>
          <p className="text-xs text-ink-soft">{shopWidthHints[width]}</p>
        </div>
        <Field
          label={`Photo height: ${value.bannerHeight} rem`}
          htmlFor="ui_shop_banner_height"
          hint="The slides are written in Pages, Shop tab, Banner. They slide by themselves (the seconds are the ones of the Hero)."
        >
          <input
            id="ui_shop_banner_height"
            type="range"
            min={shopBannerHeight.min}
            max={shopBannerHeight.max}
            step={shopBannerHeight.step}
            value={value.bannerHeight}
            onChange={(e) => onChange({ bannerHeight: Number(e.target.value) })}
            className="w-full accent-accent"
          />
        </Field>
      </div>
    );
  }

  if (id === "site") {
    const label = value.siteHeight === 0 ? "Auto" : `${value.siteHeight} rem`;
    return (
      <div className="flex flex-col gap-4">
        {show}
        <Field
          label={`Photo height: ${label}`}
          htmlFor="ui_shop_site_height"
          hint="Auto = the strip has the shape of the media itself. The media is uploaded in Pages, Shop tab, Site-page."
        >
          <input
            id="ui_shop_site_height"
            type="range"
            min={shopSiteHeight.min}
            max={shopSiteHeight.max}
            step={shopSiteHeight.step}
            value={value.siteHeight}
            onChange={(e) => onChange({ siteHeight: Number(e.target.value) })}
            className="w-full accent-accent"
          />
        </Field>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {show}

      {shopWidthLive.includes(id) && (
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Width</span>
          <div className="flex flex-wrap gap-2">
            {shopWidths.map((w) => (
              <label key={w} className={pill}>
                <input
                  type="radio"
                  value={w}
                  checked={width === w}
                  onChange={() => onChange({ widths: { ...value.widths, [id]: w } })}
                  className="sr-only"
                />
                {shopWidthLabels[w]}
              </label>
            ))}
          </div>
          <p className="text-xs text-ink-soft">{shopWidthHints[width]}</p>
        </div>
      )}

      {id === "newin" && (
        <Field
          label={`Cards: ${value.newInCount}`}
          htmlFor="ui_shop_newin_count"
          hint="How many of the newest products the row shows. The words are written in Pages, Shop tab."
        >
          <input
            id="ui_shop_newin_count"
            type="range"
            min={shopNewInCount.min}
            max={shopNewInCount.max}
            step={shopNewInCount.step}
            value={value.newInCount}
            onChange={(e) => onChange({ newInCount: Number(e.target.value) })}
            className="w-full accent-accent"
          />
        </Field>
      )}

      <Field label={`Space above: ${setting.top} rem`} htmlFor={`ui_shop_${id}_top`} hint="0 keeps the Spacing choice as it is.">
        <input
          id={`ui_shop_${id}_top`}
          type="range"
          min={sectionSpace.min}
          max={sectionSpace.max}
          step={sectionSpace.step}
          value={setting.top}
          onChange={(e) => set({ top: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </Field>
      <Field label={`Space below: ${setting.bottom} rem`} htmlFor={`ui_shop_${id}_bottom`}>
        <input
          id={`ui_shop_${id}_bottom`}
          type="range"
          min={sectionSpace.min}
          max={sectionSpace.max}
          step={sectionSpace.step}
          value={setting.bottom}
          onChange={(e) => set({ bottom: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </Field>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-ink-soft">Background</span>
        <div className="flex flex-wrap gap-2">
          {sectionSurfaces.map((s) => (
            <label key={s} className={pill}>
              <input
                type="radio"
                value={s}
                checked={setting.surface === s}
                onChange={() => set({ surface: s })}
                className="sr-only"
              />
              {sectionSurfaceLabels[s]}
            </label>
          ))}
        </div>
        <p className="text-xs text-ink-soft">{sectionSurfaceHints[setting.surface]}</p>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={setting.line}
          onChange={(e) => set({ line: e.target.checked })}
          className="accent-accent"
        />
        Divider line above
      </label>
    </div>
  );
}