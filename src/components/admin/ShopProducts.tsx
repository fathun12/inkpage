import type { ReactNode } from "react";
import { DeleteBlock } from "@/components/admin/links/DeleteBlock";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { mediaConfig } from "@/config/media";
import { productStatuses, productStatusLabels, shopConfig } from "@/config/shop";
import { dollarsFromCents, formatUsd } from "@/lib/shop-money";
import { mediaKind } from "@/lib/site-view";
import type { FormAction, ResultAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import type { ProductWithFiles, ShopSignAction } from "@/types/shop";
import { Gap, ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { CheckField } from "./panel/CheckField";
import { ChildPanels } from "./panel/ChildPanels";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelIdentity } from "./panel/PanelIdentity";
import { PanelForm } from "./panel/PanelForm";
import { ResultPillForm } from "./panel/PillForm";
import { ShopFileInput } from "./ShopFileInput";
import { SiteMediaInput } from "./SiteMediaInput";

type Actions = {
  create: ResultAction;
  save: ResultAction;
  remove: ResultAction;
  move: ResultAction;
  setStock: FormAction;
  sign: ShopSignAction;
  signMedia: VideoSignAction;
};

type Props = {
  products: ProductWithFiles[];
  actions: Actions;
  base: string;
  // The ids of the open panels (from ?edit=).
  editIds: string[];
  adding: boolean;
};

const L = shopConfig.limits;

type PanelProps = { product: ProductWithFiles | null; actions: Actions; base: string };

// One panel for a new product and for an existing one. Levels: Text, Link, Media, Options.
function ProductPanel({ product, actions, base }: PanelProps) {
  const key = product?.id ?? "new";
  return (
    <PanelForm
      resultAction={product ? actions.save : actions.create}
      resetKey={fingerprint(product)}
      title={product?.title ?? "New product"}
      saveLabel={product ? "Save product" : "Add product"}
      closeHref={base}
      footer={
        product ? (
          <PanelBlock kind="danger" hint="Press and hold the button to delete this product and its files.">
            <DeleteBlock action={actions.remove} id={product.id} doneHref={base} />
          </PanelBlock>
        ) : undefined
      }
    >
      {product && <input type="hidden" name="id" value={product.id} />}

      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`title-${key}`} hint="Required.">
          <Input id={`title-${key}`} name="title" required maxLength={L.title} defaultValue={product?.title ?? ""} />
        </Field>
        <Field label="Description" htmlFor={`description-${key}`} hint={`Optional. Up to ${L.description} characters.`}>
          <Textarea
            id={`description-${key}`}
            name="description"
            rows={5}
            maxLength={L.description}
            defaultValue={product?.description ?? ""}
          />
        </Field>
        <Field
          label="What's included"
          htmlFor={`included-${key}`}
          hint={`One item per line, up to ${L.includedLines}. For example: 1 workflow JSON`}
        >
          <Textarea id={`included-${key}`} name="included" rows={4} defaultValue={product?.included.join("\n") ?? ""} />
        </Field>
        <Field
          label="License note"
          htmlFor={`license-${key}`}
          hint="Optional. What the buyer may do: personal or commercial use. Check the license of the base model you used."
        >
          <Textarea
            id={`license-${key}`}
            name="license_note"
            rows={3}
            maxLength={L.licenseNote}
            defaultValue={product?.license_note ?? ""}
          />
        </Field>
      </PanelBlock>

      <PanelBlock kind="link" hint="The product in Dodo. Needed for paid products.">
        <Field
          label="Dodo product ID"
          htmlFor={`dodo-${key}`}
          hint="Create the same product in Dodo with the same price, then copy its ID here. Leave empty for Free."
        >
          <Input id={`dodo-${key}`} name="dodo_product_id" defaultValue={product?.dodo_product_id ?? ""} />
        </Field>
      </PanelBlock>

      <ChildPanels
        label="Add to this product"
        items={[
          {
            id: "media",
            label: "Media",
            title: "Shop media",
            icon: "image",
            count: product?.media.length ?? 0,
            children: (
              <PanelBlock kind="media" hint="Photos shown in the shop.">
                <p className="text-xs text-ink-soft">
                  JPG, PNG, WebP, GIF, MP4 or WebM, up to {mediaConfig.siteMedia.maxMb} MB each, up to {L.media} files.
                  The first one is the cover. To change the cover, remove files and add them again in the order you
                  want. Photos open a crop window, square (1:1) by default. GIFs and videos are not cropped: the shop
                  shows them cut to a square. A file uploads as soon as you pick it, then press Save in the product
                  panel.
                </p>
                <SiteMediaInput
                  slot="product"
                  current={product?.media ?? []}
                  max={L.media}
                  sign={actions.signMedia}
                  credits={{}}
                  noCredit
                  inputId={`product-media-${key}`}
                />
              </PanelBlock>
            ),
          },
          {
            id: "files",
            label: "Files",
            title: "Files to download",
            icon: "down",
            count: product?.files.length ?? 0,
            children: (
              <PanelBlock kind="media" hint="What the buyer downloads. Private.">
                {product ? (
                  <ShopFileInput productId={product.id} current={product.files} sign={actions.sign} />
                ) : (
                  <p className="text-sm text-ink-soft">Save the product first. Then open it and add its files.</p>
                )}
              </PanelBlock>
            ),
          },
        ]}
      />

      <PanelBlock kind="options">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (USD)" htmlFor={`price-${key}`} hint="For example 5 or 5.50. 0 shows as Free.">
            <Input
              id={`price-${key}`}
              name="price_usd"
              inputMode="decimal"
              required
              defaultValue={product ? dollarsFromCents(product.price_usd_cents) : "0"}
            />
          </Field>
          <Field
            label="Price (IDR)"
            htmlFor={`idr-${key}`}
            hint="Optional. Used only after rupiah payment is added. Whole rupiah, for example 75000."
          >
            <Input id={`idr-${key}`} name="price_idr" inputMode="numeric" defaultValue={product?.price_idr ?? ""} />
          </Field>
        </div>
        <Field label="Stock" htmlFor={`stock-${key}`} hint="Empty = unlimited. 0 = Sold out. Change it any time to refill.">
          <Input id={`stock-${key}`} name="stock" inputMode="numeric" defaultValue={product?.stock ?? ""} />
        </Field>
        <Field
          label="Status"
          htmlFor={`status-${key}`}
          hint="Draft: hidden. Active: shown in the shop. Archived: hidden, kept for old orders."
        >
          <Select id={`status-${key}`} name="status" defaultValue={product?.status ?? "draft"}>
            {productStatuses.map((status) => (
              <option key={status} value={status}>
                {productStatusLabels[status]}
              </option>
            ))}
          </Select>
        </Field>
        <CheckField name="show_on_home" label="Show on Home" checked={product?.show_on_home ?? false} />
      </PanelBlock>
    </PanelForm>
  );
}

export function ShopProducts({ products, actions, base, editIds, adding }: Props) {
  const rows: ItemRow[] = products.map((p, i) => {
    const cover = p.media[0];
    return {
      id: p.id,
      title: p.title,
      meta: [
        formatUsd(p.price_usd_cents),
        `stock ${p.stock === null ? "unlimited" : p.stock}`,
        productStatusLabels[p.status],
        ...(p.stock === 0 ? ["Sold out"] : []),
      ].join(" · "),
      thumb: cover ? { src: cover, kind: mediaKind(cover) } : null,
      tools: (
        <>
          {i > 0 ? (
            <ResultPillForm action={actions.move} id={p.id} fields={{ dir: "up" }} icon="up" label="Move up" />
          ) : (
            <Gap />
          )}
          {i < products.length - 1 ? (
            <ResultPillForm action={actions.move} id={p.id} fields={{ dir: "down" }} icon="down" label="Move down" />
          ) : (
            <Gap />
          )}
        </>
      ),
    };
  });

  // One panel for each id in the list (several can be open), then the panel of a new product.
  const open = editIds.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const panels: ReactNode[] = open.map((product) => (
    <PanelIdentity key={`e-${product.id}`} id={product.id}>
      <ProductPanel product={product} actions={actions} base={base} />
    </PanelIdentity>
  ));
  if (adding) {
    panels.push(
      <PanelIdentity key="new" id="new">
        <ProductPanel product={null} actions={actions} base={base} />
      </PanelIdentity>,
    );
  }

  return (
    <ItemWorkspace
      title="Products"
      rows={rows}
      selectedIds={open.map((p) => p.id)}
      empty="No products yet. Press Add to make the first one."
      panel={panels.length > 0 ? panels : null}
    />
  );
}