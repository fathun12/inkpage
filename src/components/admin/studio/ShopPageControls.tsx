"use client";

import { Field } from "@/components/ui/Field";
import {
  designIntroSizeLabels,
  designIntroSizes,
  designModeHints,
  designModeLabels,
  designModes,
  designTitleAlignHints,
  designTitleAlignLabels,
  designTitleAligns,
  designTitleSizeLabels,
  designTitleSizes,
  sectionSpace,
  sectionSurfaceHints,
  sectionSurfaceLabels,
  sectionSurfaces,
  visitSizeHints,
  visitSizeLabels,
  visitSizes,
  visitViewHints,
  visitViewLabels,
  visitViews,
  visitWideViewHints,
  visitWideViewLabels,
  visitWideViews,
  type SectionSetting,
} from "@/config/layout";
import {
  shopBannerHeight,
  shopGalleryRatioHints,
  shopGalleryRatioLabels,
  shopGalleryRatios,
  shopNewInCount,
  shopProductViewHints,
  shopProductViewLabels,
  shopProductViews,
  shopSiteHeight,
  shopWidthHints,
  shopWidthLabels,
  shopWidthLive,
  shopWidths,
  type ShopPageStyle,
  type ShopSectionId,
} from "@/config/shop-page-style";
import { Choice, FontSelect } from "./GithubControls";
import { SitePageTextControls } from "./SitePageTextControls";
import { TopBarControls } from "./TopBarControls";

const pill =
  "ink-border cursor-pointer rounded-full px-3 py-1.5 text-sm has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink";

type Props = {
  id: ShopSectionId;
  value: ShopPageStyle;
  onChange: (patch: Partial<ShopPageStyle>) => void;
  // The guides of the site-page text: drawn in the preview only.
  guides?: boolean;
  onGuides?: (value: boolean) => void;
};

// The settings of ONE section of the Shop page. No control has a name: the studio sends the whole draft as one hidden input.
export function ShopSectionControls({ id, value, onChange, guides, onGuides }: Props) {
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

  const widthPicker = (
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
  );

  const cropLabel = (v: number) => (v === 0 ? "Top" : v === 100 ? "Bottom" : v === 50 ? "Middle" : `${v}%`);
  const cropField = (key: "siteCrop" | "site2Crop" | "bannerCrop" | "mediaLinkCrop", inputId: string) => (
    <Field
      label={`Photo crop: ${cropLabel(value[key])}`}
      htmlFor={inputId}
      hint="Which part of the photo stays visible when the height cuts it: Top, Middle or Bottom. Works for pictures, GIFs and videos."
    >
      <input
        id={inputId}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value[key]}
        onChange={(e) => onChange({ [key]: Number(e.target.value) } as Partial<ShopPageStyle>)}
        className="w-full accent-accent"
      />
    </Field>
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
        {widthPicker}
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
        {cropField("bannerCrop", "ui_shop_banner_crop")}
      </div>
    );
  }

  if (id === "site" || id === "site2") {
    const current = id === "site" ? value.siteHeight : value.site2Height;
    const label = current === 0 ? "Auto" : `${current} rem`;
    return (
      <div className="flex flex-col gap-4">
        {show}
        <Field
          label={`Photo height: ${label}`}
          htmlFor={`ui_shop_${id}_height`}
          hint={
            id === "site"
              ? "Auto = the strip has the shape of the media itself. The media is uploaded in Pages, Shop tab, Site-page."
              : "Auto = the shape of the media itself. It sits right above the footer. The media is uploaded in Pages, Shop tab, Second site-page. Show off = hidden."
          }
        >
          <input
            id={`ui_shop_${id}_height`}
            type="range"
            min={shopSiteHeight.min}
            max={shopSiteHeight.max}
            step={shopSiteHeight.step}
            value={current}
            onChange={(e) => onChange(id === "site" ? { siteHeight: Number(e.target.value) } : { site2Height: Number(e.target.value) })}
            className="w-full accent-accent"
          />
        </Field>
        {current !== 0 && cropField(id === "site" ? "siteCrop" : "site2Crop", `ui_shop_${id}_crop`)}
        {id === "site" && (
          <SitePageTextControls
            value={value.siteText}
            onChange={(siteText) => onChange({ siteText })}
            guides={guides}
            onGuides={onGuides}
          />
        )}
      </div>
    );
  }

  if (id === "visit") {
    const wide = value.visitMode === "full";
    return (
      <div className="flex flex-col gap-4">
        {show}
        <p className="text-xs text-ink-soft">
          The sites are the ones of Home (Pages, tab Home, Visit website). Only the look is apart from Home.
        </p>
        <Choice
          label="Mode"
          list={designModes}
          labels={designModeLabels}
          value={value.visitMode}
          hint={designModeHints[value.visitMode]}
          onPick={(visitMode) => onChange({ visitMode })}
        />
        {wide ? (
          <Choice
            label="Layout"
            list={visitWideViews}
            labels={visitWideViewLabels}
            value={value.visitWideView}
            hint={visitWideViewHints[value.visitWideView]}
            onPick={(visitWideView) => onChange({ visitWideView })}
          />
        ) : (
          <Choice
            label="Layout"
            list={visitViews}
            labels={visitViewLabels}
            value={value.visitView}
            hint={visitViewHints[value.visitView]}
            onPick={(visitView) => onChange({ visitView })}
          />
        )}
        {!wide && value.visitView === "grid" && (
          <Choice
            label="Size"
            list={visitSizes}
            labels={visitSizeLabels}
            value={value.visitSize}
            hint={visitSizeHints[value.visitSize]}
            onPick={(visitSize) => onChange({ visitSize })}
          />
        )}
        <div className="flex flex-col gap-4 border-t border-line pt-4">
          <Choice
            label="Title place"
            list={designTitleAligns}
            labels={designTitleAlignLabels}
            value={value.visitTitleAlign}
            hint={designTitleAlignHints[value.visitTitleAlign]}
            onPick={(visitTitleAlign) => onChange({ visitTitleAlign })}
          />
          <FontSelect
            id="ui_shop_visit_title_font"
            label="Title font"
            value={value.visitTitleFont}
            hint="Default is the small label. Pick a font or a size to turn the title into a big heading."
            onPick={(visitTitleFont) => onChange({ visitTitleFont })}
          />
          <Choice
            label="Title size"
            list={designTitleSizes}
            labels={designTitleSizeLabels}
            value={value.visitTitleSize}
            onPick={(visitTitleSize) => onChange({ visitTitleSize })}
          />
        </div>
        <div className="flex flex-col gap-4 border-t border-line pt-4">
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Text under the title</span>
          <FontSelect
            id="ui_shop_visit_intro_font"
            label="Font"
            value={value.visitIntroFont}
            hint="The text is written in Pages, Shop tab, Section titles."
            onPick={(visitIntroFont) => onChange({ visitIntroFont })}
          />
          <Choice
            label="Size"
            list={designIntroSizes}
            labels={designIntroSizeLabels}
            value={value.visitIntroSize}
            hint="Auto follows the size of the title."
            onPick={(visitIntroSize) => onChange({ visitIntroSize })}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {show}

      {shopWidthLive.includes(id) && widthPicker}

      {id === "medialink" && cropField("mediaLinkCrop", "ui_shop_medialink_crop")}

      {id === "gallery" && (
        <>
          <Choice
            label="Ratio"
            list={shopGalleryRatios}
            labels={shopGalleryRatioLabels}
            value={value.galleryRatio}
            hint={shopGalleryRatioHints[value.galleryRatio]}
            onPick={(galleryRatio) => onChange({ galleryRatio })}
          />
          <Field
            label={`Crop position: ${value.galleryCrop}`}
            htmlFor="ui_shop_gallery_crop"
            hint="Which part of a photo shows in the frame: 0 the top, 50 the middle, 100 the bottom. The photos are written in Pages, Shop tab, Gallery."
          >
            <input
              id="ui_shop_gallery_crop"
              type="range"
              min={0}
              max={100}
              step={5}
              value={value.galleryCrop}
              onChange={(e) => onChange({ galleryCrop: Number(e.target.value) })}
              className="w-full accent-accent"
            />
          </Field>
        </>
      )}

      {id === "products" && (
        <>
          <Choice
            label="Layout"
            list={shopProductViews}
            labels={shopProductViewLabels}
            value={value.productsView}
            hint={shopProductViewHints[value.productsView]}
            onPick={(productsView) => onChange({ productsView })}
          />
          {value.productsView !== "line" && (
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-ink-soft">Rows</span>
              <div className="flex flex-wrap gap-2">
                {([1, 2] as const).map((n) => (
                  <label key={n} className={pill}>
                    <input
                      type="radio"
                      value={n}
                      checked={value.productsRows === n}
                      onChange={() => onChange({ productsRows: n })}
                      className="sr-only"
                    />
                    {n === 1 ? "One row" : "Two rows"}
                  </label>
                ))}
              </div>
              <p className="text-xs text-ink-soft">
                At most this many rows show. The rest are in the Catalog (the link above the products).
              </p>
            </div>
          )}
          <div className="flex flex-col gap-4 border-t border-line pt-4">
            <Choice
              label="Title place"
              list={designTitleAligns}
              labels={designTitleAlignLabels}
              value={value.productsTitleAlign}
              hint={designTitleAlignHints[value.productsTitleAlign]}
              onPick={(productsTitleAlign) => onChange({ productsTitleAlign })}
            />
            <FontSelect
              id="ui_shop_products_title_font"
              label="Title font"
              value={value.productsTitleFont}
              hint="Default is the font of the title as it is now. Pick a font to change it."
              onPick={(productsTitleFont) => onChange({ productsTitleFont })}
            />
            <Choice
              label="Title size"
              list={designTitleSizes}
              labels={designTitleSizeLabels}
              value={value.productsTitleSize}
              hint="Auto keeps the big title of this page."
              onPick={(productsTitleSize) => onChange({ productsTitleSize })}
            />
          </div>
          <div className="flex flex-col gap-4 border-t border-line pt-4">
            <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Text under the title</span>
            <FontSelect
              id="ui_shop_products_intro_font"
              label="Font"
              value={value.productsIntroFont}
              hint="Default is the font of the site. The text is written in Pages, Shop tab, Section titles. If that box is empty, the Home text is used."
              onPick={(productsIntroFont) => onChange({ productsIntroFont })}
            />
            <Choice
              label="Size"
              list={designIntroSizes}
              labels={designIntroSizeLabels}
              value={value.productsIntroSize}
              hint="Auto follows the size of the title."
              onPick={(productsIntroSize) => onChange({ productsIntroSize })}
            />
          </div>
        </>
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