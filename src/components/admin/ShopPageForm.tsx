import type { ReactNode } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { mediaConfig } from "@/config/media";
import { bannerSlots, isoToWib } from "@/config/shop-page-style";
import { siteLimits, type SiteSettings } from "@/config/site-content";
import type { FormAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import { SiteMediaInput } from "./SiteMediaInput";

const mediaHint = `JPG, PNG, WebP, GIF, MP4 or WebM, up to ${mediaConfig.siteMedia.maxMb} MB, kept in original quality. A file uploads as soon as you pick it, then press Save.`;

function Section({ title, hint, open, children }: { title: string; hint?: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="ink-border rounded-md bg-surface">
      <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 px-4 py-3">
        <span className="font-display text-lg font-bold">{title}</span>
        {hint && <span className="font-mono text-xs text-ink-soft">{hint}</span>}
      </summary>
      <div className="flex flex-col gap-5 border-t border-line p-4">{children}</div>
    </details>
  );
}

type Props = {
  action: FormAction;
  sign: VideoSignAction;
  site: SiteSettings;
  // The active products, for the Featured products pick.
  products: { id: string; title: string }[];
};

// The texts and the media of the Shop page (/shop). Look, width and space are set in Customize, page Shop.
export function ShopPageForm({ action, sign, site, products }: Props) {
  const shop = site.shopPage;
  const event = shop.event;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="tab" value="shop" />

      <Section title="News bar" hint="The thin bar at the very top of the Shop page. It has its own text, apart from Home." open>
        {Array.from({ length: siteLimits.news }, (_, i) => shop.news[i]).map((item, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-2">
            <Field label={`Line ${i + 1}`} htmlFor={`shop_news_text_${i}`} hint={i === 0 ? "Leave a row empty to skip it." : undefined}>
              <Input id={`shop_news_text_${i}`} name={`shop_news_text_${i}`} defaultValue={item?.text ?? ""} maxLength={siteLimits.newsText} />
            </Field>
            <Field label="Link" htmlFor={`shop_news_url_${i}`} hint={i === 0 ? "Optional." : undefined}>
              <Input id={`shop_news_url_${i}`} name={`shop_news_url_${i}`} type="url" placeholder="https://" defaultValue={item?.url ?? ""} />
            </Field>
          </div>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="shop_clock" defaultChecked={shop.showClock} className="accent-accent" />
          Show a clock at the left of the bar (Jakarta time, 24 hours)
        </label>

        <div className="flex flex-col gap-4 border border-line p-3">
          <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Event (a discount, a sale)</p>
          <p className="text-xs text-ink-soft">
            Only a display in the bar: a big percent, the name, the time left and an optional code. It changes no price.
            Times are WIB (Jakarta). Before the start it shows &quot;Starts&quot; and the date. After the end it disappears by itself.
            Without a percent it is a plain countdown. Leave everything empty for no event.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" htmlFor="shop_event_name" hint="For example Black Friday. Required for an event.">
              <Input id="shop_event_name" name="shop_event_name" defaultValue={event?.name ?? ""} maxLength={siteLimits.eventName} />
            </Field>
            <Field label="Percent" htmlFor="shop_event_percent" hint="Optional. A whole number from 1 to 99.">
              <Input id="shop_event_percent" name="shop_event_percent" type="number" min={1} max={99} defaultValue={event?.percent ?? ""} />
            </Field>
            <Field label="Starts" htmlFor="shop_event_start" hint="Optional. Empty = it shows from now.">
              <Input id="shop_event_start" name="shop_event_start" type="datetime-local" defaultValue={isoToWib(event?.start)} />
            </Field>
            <Field label="Ends" htmlFor="shop_event_end" hint="Required for an event.">
              <Input id="shop_event_end" name="shop_event_end" type="datetime-local" defaultValue={isoToWib(event?.end)} />
            </Field>
          </div>
          <Field label="Code" htmlFor="shop_event_code" hint="Optional. A discount code to show, for example BF20.">
            <Input id="shop_event_code" name="shop_event_code" defaultValue={event?.code ?? ""} maxLength={siteLimits.eventCode} />
          </Field>
        </div>
      </Section>

      <Section title="Site-page" hint="One media (picture, GIF or video) edge to edge under the news bar.">
        <Field label="Media" htmlFor="site-sitepage" hint={`One item. ${mediaHint}`}>
          <SiteMediaInput
            slot="sitepage"
            current={shop.siteMedia ? [shop.siteMedia] : []}
            max={1}
            sign={sign}
            credits={site.credits}
            noCredit
          />
        </Field>
      </Section>

      <Section
        title="Site-page text and buttons"
        hint="Words and buttons on top of the site-page media. Color, font, size and place are set in Customize, page Shop, Site-page."
      >
        {Array.from({ length: siteLimits.siteTexts }, (_, i) => shop.siteTexts[i]).map((set, i) => (
          <details key={i} open={i === 0 || Boolean(set)} className="ink-border rounded-md">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-sm [&::-webkit-details-marker]:hidden">
              <span>Text {i + 1}</span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">{set ? "Filled" : "Empty"}</span>
            </summary>
            <div className="flex flex-col gap-4 px-3 pb-3">
              <Field
                label="Main text"
                htmlFor={`shop_site_main_${i}`}
                hint={i === 0 ? `Optional. The biggest line. Up to ${siteLimits.siteMain} characters.` : undefined}
              >
                <Textarea id={`shop_site_main_${i}`} name={`shop_site_main_${i}`} defaultValue={set?.main ?? ""} rows={2} maxLength={siteLimits.siteMain} />
              </Field>
              <Field
                label="H2"
                htmlFor={`shop_site_h2_${i}`}
                hint={i === 0 ? `Optional. The middle line. Up to ${siteLimits.siteH2} characters.` : undefined}
              >
                <Textarea id={`shop_site_h2_${i}`} name={`shop_site_h2_${i}`} defaultValue={set?.h2 ?? ""} rows={2} maxLength={siteLimits.siteH2} />
              </Field>
              <Field
                label="H3"
                htmlFor={`shop_site_h3_${i}`}
                hint={i === 0 ? `Optional. The smallest text, for a sentence or two. Up to ${siteLimits.siteH3} characters.` : undefined}
              >
                <Textarea id={`shop_site_h3_${i}`} name={`shop_site_h3_${i}`} defaultValue={set?.h3 ?? ""} rows={3} maxLength={siteLimits.siteH3} />
              </Field>
            </div>
          </details>
        ))}
        {Array.from({ length: siteLimits.siteButtons }, (_, i) => shop.siteButtons[i]).map((b, i) => (
          <div key={i} className="grid gap-3 sm:grid-cols-2">
            <Field
              label={`Button ${i + 1} text`}
              htmlFor={`shop_site_btn_label_${i}`}
              hint={i === 0 ? "Optional. A button needs a text and a link. Leave a button empty to skip it." : undefined}
            >
              <Input id={`shop_site_btn_label_${i}`} name={`shop_site_btn_label_${i}`} defaultValue={b?.label ?? ""} maxLength={siteLimits.bannerLabel} />
            </Field>
            <Field label={`Button ${i + 1} link`} htmlFor={`shop_site_btn_url_${i}`} hint={i === 0 ? "Must start with https://" : undefined}>
              <Input id={`shop_site_btn_url_${i}`} name={`shop_site_btn_url_${i}`} type="url" placeholder="https://" defaultValue={b?.url ?? ""} />
            </Field>
          </div>
        ))}
        <p className="text-xs text-ink-soft">
          Up to five texts. With more than one, they take turns by themselves (how they change is set in Customize, page
          Shop, Site-page, Several texts). The buttons are the same for all the texts. Everything shows on the first
          site-page only, and only when it has a media. Leave all empty for no text.
        </p>
      </Section>

      <Section title="Banner" hint="Slides with a full media, a title, a text and a button. Up to 6. They slide by themselves.">
        {bannerSlots.map((slot, i) => {
          const s = shop.banners[i];
          return (
            <div key={slot} className="flex flex-col gap-3 border border-line p-3">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">Slide {i + 1}</p>
              <Field label="Media" htmlFor={`site-${slot}`} hint={`Leave empty to skip this slide. ${mediaHint}`}>
                <SiteMediaInput
                  slot={slot}
                  current={s ? [s.media] : []}
                  max={1}
                  sign={sign}
                  credits={site.credits}
                  noCredit
                />
              </Field>
              <Field label="Title" htmlFor={`shop_banner_title_${i}`} hint="Optional.">
                <Input id={`shop_banner_title_${i}`} name={`shop_banner_title_${i}`} defaultValue={s?.title ?? ""} maxLength={siteLimits.title} />
              </Field>
              <Field label="Text" htmlFor={`shop_banner_text_${i}`} hint="Optional. One or two sentences.">
                <Textarea id={`shop_banner_text_${i}`} name={`shop_banner_text_${i}`} defaultValue={s?.text ?? ""} rows={2} maxLength={siteLimits.intro} />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Button text" htmlFor={`shop_banner_label_${i}`} hint="Optional. Needs a link.">
                  <Input id={`shop_banner_label_${i}`} name={`shop_banner_label_${i}`} defaultValue={s?.label ?? ""} maxLength={siteLimits.bannerLabel} />
                </Field>
                <Field label="Button link" htmlFor={`shop_banner_url_${i}`}>
                  <Input id={`shop_banner_url_${i}`} name={`shop_banner_url_${i}`} type="url" placeholder="https://" defaultValue={s?.url ?? ""} />
                </Field>
              </div>
            </div>
          );
        })}
      </Section>

      <Section title="Gallery" hint="A wide frame of photos that fade into each other. Up to 12.">
        <Field label={`Photos (up to ${siteLimits.gallery})`} htmlFor="site-shopgallery" hint={mediaHint}>
          <SiteMediaInput
            slot="shopgallery"
            current={shop.gallery}
            max={siteLimits.gallery}
            sign={sign}
            credits={site.credits}
            noCredit
          />
        </Field>
      </Section>

      <Section title="Second site-page" hint="One more media strip right above the footer. Turn it off in Customize.">
        <Field label="Media" htmlFor="site-sitepage2" hint={`One item. ${mediaHint}`}>
          <SiteMediaInput
            slot="sitepage2"
            current={shop.siteMedia2 ? [shop.siteMedia2] : []}
            max={1}
            sign={sign}
            credits={site.credits}
            noCredit
          />
        </Field>
      </Section>

      <Section title="Featured products" hint="One or two big products. Pick them from the active products.">
        {[0, 1].map((i) => (
          <Field key={i} label={`Product ${i + 1}`} htmlFor={`shop_featured_${i}`} hint={i === 1 ? "Optional." : undefined}>
            <Select id={`shop_featured_${i}`} name={`shop_featured_${i}`} defaultValue={shop.featured[i] ?? ""}>
              <option value="">None</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </Field>
        ))}
      </Section>

      <Section title="Media link" hint="A wide photo with a link to the Catalog under it.">
        <Field label="Photo" htmlFor="site-medialink" hint={`One item. ${mediaHint}`}>
          <SiteMediaInput
            slot="medialink"
            current={shop.mediaLinkMedia ? [shop.mediaLinkMedia] : []}
            max={1}
            sign={sign}
            credits={site.credits}
            noCredit
          />
        </Field>
      </Section>

      <Section title="Section titles" hint="All the texts of the sections of the Shop page.">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="New In title" htmlFor="shop_newin_title" hint="Default: New In.">
            <Input id="shop_newin_title" name="shop_newin_title" defaultValue={shop.newInTitle ?? ""} maxLength={siteLimits.title} />
          </Field>
          <Field label="New In button" htmlFor="shop_newin_label" hint="Default: Shop New In.">
            <Input id="shop_newin_label" name="shop_newin_label" defaultValue={shop.newInLabel ?? ""} maxLength={siteLimits.bannerLabel} />
          </Field>
        </div>
        <Field label="New In text" htmlFor="shop_newin_text" hint="Optional. Two lines at most look best.">
          <Textarea id="shop_newin_text" name="shop_newin_text" defaultValue={shop.newInText ?? ""} rows={2} maxLength={siteLimits.intro} />
        </Field>
        <Field label="Featured products title" htmlFor="shop_featured_title" hint="Optional.">
          <Input id="shop_featured_title" name="shop_featured_title" defaultValue={shop.featuredTitle ?? ""} maxLength={siteLimits.title} />
        </Field>
        <Field label="Featured products text" htmlFor="shop_featured_text" hint="Optional.">
          <Textarea id="shop_featured_text" name="shop_featured_text" defaultValue={shop.featuredText ?? ""} rows={2} maxLength={siteLimits.intro} />
        </Field>
        <Field
          label="Visit website text under the title"
          htmlFor="shop_visit_intro"
          hint="Optional. Under the Visit website title of the Shop page. Its font and size are set in Customize, page Shop, Visit website. Up to 400 characters."
        >
          <Textarea id="shop_visit_intro" name="shop_visit_intro" defaultValue={shop.visitIntro ?? ""} rows={3} maxLength={siteLimits.intro} />
        </Field>
        <Field label="Media link title" htmlFor="shop_medialink_title" hint="Optional. The big title under the photo.">
          <Input id="shop_medialink_title" name="shop_medialink_title" defaultValue={shop.mediaLinkTitle ?? ""} maxLength={siteLimits.title} />
        </Field>
        <Field label="Media link text" htmlFor="shop_medialink_text" hint="Optional. One sentence.">
          <Textarea id="shop_medialink_text" name="shop_medialink_text" defaultValue={shop.mediaLinkText ?? ""} rows={2} maxLength={siteLimits.intro} />
        </Field>
        <Field label="Media link text link" htmlFor="shop_medialink_label" hint="Optional. Default: the Catalog link below.">
          <Input id="shop_medialink_label" name="shop_medialink_label" defaultValue={shop.mediaLinkLabel ?? ""} maxLength={siteLimits.bannerLabel} />
        </Field>
        <Field
          label="Products text under the title"
          htmlFor="shop_products_intro"
          hint="Optional. Under the title of the Shop page (that title is set in the admin Shop, Settings). Up to 400 characters."
        >
          <Textarea id="shop_products_intro" name="shop_products_intro" defaultValue={shop.productsIntro ?? ""} rows={3} maxLength={siteLimits.intro} />
        </Field>
        <Field
          label="Catalog link"
          htmlFor="shop_catalog_label"
          hint="Optional. Default: Catalog. The text link above the products, and the title of the Catalog page."
        >
          <Input id="shop_catalog_label" name="shop_catalog_label" defaultValue={shop.catalogLabel ?? ""} maxLength={siteLimits.title} />
        </Field>
      </Section>

      <div>
        <SubmitButton variant="accent">Save Shop</SubmitButton>
      </div>
    </form>
  );
}