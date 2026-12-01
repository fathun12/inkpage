import { Field, Input, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { siteLimits, type SiteSettings } from "@/config/site-content";
import type { FormAction } from "@/types/form";

// The texts of the Shop page (/shop). Look, width and space are set in Customize, page Shop.
export function ShopPageForm({ action, site }: { action: FormAction; site: SiteSettings }) {
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="tab" value="shop" />
      <details open className="ink-border rounded-md bg-surface">
        <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 px-4 py-3">
          <span className="font-display text-lg font-bold">Section titles</span>
          <span className="font-mono text-xs text-ink-soft">All the texts of the sections of the Shop page.</span>
        </summary>
        <div className="flex flex-col gap-5 border-t border-line p-4">
          <Field
            label="Products text under the title"
            htmlFor="shop_products_intro"
            hint="Optional. Under the title of the Shop page (that title is set in the admin Shop, Settings). Up to 400 characters."
          >
            <Textarea
              id="shop_products_intro"
              name="shop_products_intro"
              defaultValue={site.shopPage.productsIntro ?? ""}
              rows={3}
              maxLength={siteLimits.intro}
            />
          </Field>
          <Field
            label="Catalog link"
            htmlFor="shop_catalog_label"
            hint="Optional. Default: Catalog. The text link above the products, and the title of the Catalog page."
          >
            <Input
              id="shop_catalog_label"
              name="shop_catalog_label"
              defaultValue={site.shopPage.catalogLabel ?? ""}
              maxLength={siteLimits.title}
            />
          </Field>
        </div>
      </details>
      <div>
        <SubmitButton variant="accent">Save Shop</SubmitButton>
      </div>
    </form>
  );
}