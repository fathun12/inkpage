import { Field, Input, Textarea } from "@/components/ui/Field";
import { Img } from "@/components/ui/Img";
import { PanelBlock } from "@/components/admin/panel/PanelBlock";
import { SiteMediaInput } from "@/components/admin/SiteMediaInput";
import { mediaConfig } from "@/config/media";
import { bannerSlots } from "@/config/shop-page-style";
import { siteLimits, type ShopBannerSlide, type SiteSettings, type SiteTextSet } from "@/config/site-content";
import type { VideoSignAction } from "@/types/media";
import { RowSet, type RowSlot } from "./RowSet";

const mediaHint = `JPG, PNG, WebP, GIF, MP4 or WebM, up to ${mediaConfig.siteMedia.maxMb} MB, kept in original quality. A file uploads as soon as you pick it, then press Save.`;

function Thumb({ src }: { src: string }) {
  return /\.(mp4|webm)(\?|#|$)/i.test(src) ? (
    <video src={`${src}#t=0.1`} muted preload="metadata" className="pl-thumb" />
  ) : (
    <Img src={src} className="pl-thumb" />
  );
}

// Up to 6 slides. A slide without media is not saved, so the media block says it is needed.
export function BannerRows({ site, sign }: { site: SiteSettings; sign: VideoSignAction }) {
  const banners = site.shopPage.banners;
  const slots: RowSlot[] = bannerSlots.map((slot, i) => {
    const s = banners[i];
    const build = (it: ShopBannerSlide | undefined) => (
      <>
        <PanelBlock kind="media" hint="A slide needs a media.">
          <Field label="Media" htmlFor={`site-${slot}`} hint={mediaHint}>
            <SiteMediaInput
              slot={slot}
              current={it ? [it.media] : []}
              max={1}
              sign={sign}
              credits={site.credits}
              noCredit
            />
          </Field>
        </PanelBlock>
        <PanelBlock kind="text">
          <Field label="Title" htmlFor={`shop_banner_title_${i}`} hint="Optional.">
            <Input id={`shop_banner_title_${i}`} name={`shop_banner_title_${i}`} defaultValue={it?.title ?? ""} maxLength={siteLimits.title} />
          </Field>
          <Field label="Text" htmlFor={`shop_banner_text_${i}`} hint="Optional. One or two sentences.">
            <Textarea id={`shop_banner_text_${i}`} name={`shop_banner_text_${i}`} defaultValue={it?.text ?? ""} rows={2} maxLength={siteLimits.intro} />
          </Field>
        </PanelBlock>
        <PanelBlock kind="link" hint="Optional button. It needs a text and a link.">
          <Field label="Button text" htmlFor={`shop_banner_label_${i}`}>
            <Input id={`shop_banner_label_${i}`} name={`shop_banner_label_${i}`} defaultValue={it?.label ?? ""} maxLength={siteLimits.bannerLabel} />
          </Field>
          <Field label="Button link" htmlFor={`shop_banner_url_${i}`}>
            <Input id={`shop_banner_url_${i}`} name={`shop_banner_url_${i}`} type="text" inputMode="url" placeholder="https://" defaultValue={it?.url ?? ""} />
          </Field>
        </PanelBlock>
      </>
    );
    return {
      fields: build(s),
      blank: s ? build(undefined) : undefined,
      // Removing a saved slide must also tell the server to drop its media.
      removed: s ? <input type="hidden" name={`remove_${slot}`} value={s.media} /> : undefined,
      thumb: s ? <Thumb src={s.media} /> : undefined,
      values: {
        [`shop_banner_title_${i}`]: s?.title ?? "",
        [`shop_banner_text_${i}`]: s?.text ?? "",
        [`shop_banner_label_${i}`]: s?.label ?? "",
      },
    };
  });
  return (
    <RowSet
      noun="Banner slide"
      icon="image"
      filled={banners.map((_, i) => i)}
      slots={slots}
      titleFrom={["shop_banner_title_"]}
      metaFrom={["shop_banner_text_", "shop_banner_label_"]}
      fallbackTitle="Untitled slide"
      fallbackMeta="Media only"
    />
  );
}

// Up to 5 texts for the site-page, each with a main text, an H2 and an H3.
export function SiteTextRows({ site }: { site: SiteSettings }) {
  const texts = site.shopPage.siteTexts;
  const slots: RowSlot[] = Array.from({ length: siteLimits.siteTexts }, (_, i) => {
    const set = texts[i];
    const build = (it: SiteTextSet | undefined) => (
      <PanelBlock kind="text" hint="Fill at least one of the three.">
        <Field label="Main text" htmlFor={`shop_site_main_${i}`} hint={`The biggest line. Up to ${siteLimits.siteMain} characters.`}>
          <Textarea id={`shop_site_main_${i}`} name={`shop_site_main_${i}`} defaultValue={it?.main ?? ""} rows={2} maxLength={siteLimits.siteMain} />
        </Field>
        <Field label="H2" htmlFor={`shop_site_h2_${i}`} hint={`The middle line. Up to ${siteLimits.siteH2} characters.`}>
          <Textarea id={`shop_site_h2_${i}`} name={`shop_site_h2_${i}`} defaultValue={it?.h2 ?? ""} rows={2} maxLength={siteLimits.siteH2} />
        </Field>
        <Field label="H3" htmlFor={`shop_site_h3_${i}`} hint={`The smallest text, for a sentence or two. Up to ${siteLimits.siteH3} characters.`}>
          <Textarea id={`shop_site_h3_${i}`} name={`shop_site_h3_${i}`} defaultValue={it?.h3 ?? ""} rows={3} maxLength={siteLimits.siteH3} />
        </Field>
      </PanelBlock>
    );
    return {
      fields: build(set),
      blank: set ? build(undefined) : undefined,
      values: {
        [`shop_site_main_${i}`]: set?.main ?? "",
        [`shop_site_h2_${i}`]: set?.h2 ?? "",
        [`shop_site_h3_${i}`]: set?.h3 ?? "",
      },
    };
  });
  return (
    <RowSet
      noun="Site-page text"
      icon="pen"
      filled={texts.map((_, i) => i)}
      slots={slots}
      titleFrom={["shop_site_main_", "shop_site_h2_", "shop_site_h3_"]}
      metaFrom={["shop_site_h3_"]}
      fallbackTitle="Empty text"
      fallbackMeta="Words on the site-page"
    />
  );
}