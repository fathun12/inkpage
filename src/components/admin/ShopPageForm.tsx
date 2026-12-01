import type { ReactNode } from "react";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { mediaConfig } from "@/config/media";
import { isoToWib } from "@/config/shop-page-style";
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

type Props = { action: FormAction; sign: VideoSignAction; site: SiteSettings };

// The texts and the media of the Shop page (/shop). Look, width and space are set in Customize, page Shop.
export function ShopPageForm({ action, sign, site }: Props) {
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

      <Section title="Section titles" hint="All the texts of the sections of the Shop page.">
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