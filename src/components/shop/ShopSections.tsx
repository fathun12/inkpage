import Link from "next/link";
import { MediaSlider } from "@/components/site/MediaSlider";
import { Reveal } from "@/components/site/Reveal";
import { SectionBox } from "@/components/site/SectionBox";
import { shopWidthClass, type ShopPageStyle } from "@/config/shop-page-style";
import type { ShopPageText } from "@/config/site-content";
import { productState } from "@/lib/shop-status";
import type { Product } from "@/types/shop";
import type { CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { mediaKind } from "@/lib/site-view";
import { ProductMedia } from "./ProductMedia";

const underline =
  "font-mono text-xs uppercase tracking-widest underline decoration-accent decoration-1 underline-offset-4 transition-colors duration-(--dur-base) hover:text-accent";

type Common = {
  products: Product[];
  open: boolean;
  base: string;
  style: ShopPageStyle;
  text: ShopPageText;
  catalogLabel: string;
};

// The cover of a product in a frame, or an empty frame when it has no media.
function Photo({ product, aspect, eager }: { product: Product; aspect: string; eager?: boolean }) {
  const cover = product.media[0];
  if (!cover) {
    return <div aria-hidden className="w-full border border-line bg-surface" style={{ aspectRatio: aspect }} />;
  }
  return <ProductMedia url={cover} alt={product.title} aspect={aspect} eager={eager} />;
}

// The newest products first (by the date they were made).
function newest(products: Product[], n: number): Product[] {
  const stamp = (p: Product) => Date.parse((p as Product & { created_at?: string }).created_at ?? "") || 0;
  return products
    .map((p, i) => ({ p, i }))
    .sort((a, b) => stamp(b.p) - stamp(a.p) || b.i - a.i)
    .slice(0, n)
    .map((x) => x.p);
}

// New In: the words at the left (a small label with the number, a big serif title, a text, a black button),
// and a row of portrait cards at the right that slides by itself.
export function ShopNewIn({ products, open, base, style, text, seconds }: Common & { seconds: number }) {
  const setting = style.sections.newin;
  if (setting.hidden || products.length === 0) return null;
  const items = newest(products, style.newInCount);
  const box = shopWidthClass[style.widths.newin];
  const title = text.newInTitle ?? "New In";
  return (
    <SectionBox setting={setting}>
      <section aria-label={title} className={`${box} site-pt site-pb`}>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center lg:gap-14">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink-soft">
              {items.length} new {items.length === 1 ? "item" : "items"}
            </p>
            <h2 className="mt-3 font-display text-5xl leading-none sm:text-6xl">{title}</h2>
            {text.newInText && <p className="mt-4 max-w-xs whitespace-pre-line text-ink-soft">{text.newInText}</p>}
            <Link
              href={`${base}/catalog`}
              className="mt-6 inline-block bg-ink px-6 py-3 font-mono text-xs uppercase tracking-widest text-bg transition-opacity duration-(--dur-base) hover:opacity-80"
            >
              {text.newInLabel ?? "Shop New In"}
            </Link>
          </Reveal>
          <div className="min-w-0">
            <MediaSlider count={items.length} seconds={seconds} hideWhenFits gap="gap-4">
              {items.map((product, i) => {
                const state = productState(product, open);
                return (
                  <li key={product.id} className="w-[46%] shrink-0 sm:w-[30%] lg:w-[31%]">
                    <Link href={`${base}/${product.slug}`} className="group block">
                      <Photo product={product} aspect="3 / 4" eager={i < 3} />
                      <span className="mt-3 block font-mono text-[11px] uppercase tracking-widest group-hover:underline">
                        {product.title}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] tracking-widest text-ink-soft">
                        {state.price}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </MediaSlider>
          </div>
        </div>
      </section>
    </SectionBox>
  );
}

// Featured products: one or two, big and not even. The first is tall and wide, the second is smaller and lower.
export function ShopFeatured({ products, open, base, style, text }: Common) {
  const setting = style.sections.featured;
  if (setting.hidden) return null;
  const picked = text.featured
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 2);
  if (picked.length === 0) return null;
  const box = shopWidthClass[style.widths.featured];
  return (
    <SectionBox setting={setting}>
      <section aria-label={text.featuredTitle ?? "Featured products"} className={`${box} site-pt site-pb`}>
        {(text.featuredTitle || text.featuredText) && (
          <Reveal className="mb-10 max-w-xl">
            {text.featuredTitle && <h2 className="font-display text-4xl leading-none sm:text-5xl">{text.featuredTitle}</h2>}
            {text.featuredText && <p className="mt-4 whitespace-pre-line text-ink-soft">{text.featuredText}</p>}
          </Reveal>
        )}
        <ul className="grid gap-12 md:grid-cols-12 md:gap-x-10">
          {picked.map((product, i) => {
            const state = productState(product, open);
            const first = i === 0;
            return (
              <li key={product.id} className={first ? "md:col-span-7" : "md:col-span-5 md:mt-32"}>
                <Reveal delay={i * 120}>
                  <Link href={`${base}/${product.slug}`} className="group block">
                    <Photo product={product} aspect={first ? "4 / 5" : "1 / 1"} eager={first} />
                    <span className="mt-5 flex flex-col gap-2">
                      <span className="block font-display text-3xl leading-tight sm:text-4xl">{product.title}</span>
                      <span className="font-mono text-xs uppercase tracking-widest text-ink-soft">{state.price}</span>
                      <span className={`${underline} self-start`}>View product</span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>
    </SectionBox>
  );
}

// Media link: a wide photo, and under it a big title at the left, a sentence and a link to the Catalog at the right.
export function ShopMediaLink({ base, style, text, catalogLabel }: Omit<Common, "products" | "open">) {
  const setting = style.sections.medialink;
  const media = text.mediaLinkMedia;
  if (setting.hidden || !media) return null;
  const box = shopWidthClass[style.widths.medialink];
  const href = `${base}/catalog`;
  return (
    <SectionBox setting={setting}>
      <section aria-label={text.mediaLinkTitle ?? catalogLabel} className={`${box} site-pt site-pb`}>
        <Reveal variant="still">
          <Link href={href} className="block">
            <div
              data-lazy-zone
              className="relative w-full overflow-hidden border border-line bg-surface"
              style={{ aspectRatio: "5 / 2", "--crop": `${style.mediaLinkCrop}%` } as CSSProperties}
            >
              {mediaKind(media) === "video" ? (
                <LazyVideo
                  src={media}
                  className="absolute inset-0 size-full object-cover [object-position:50%_var(--crop)]"
                />
              ) : (
                <Img
                  src={media}
                  alt={text.mediaLinkTitle ?? ""}
                  className="absolute inset-0 size-full object-cover [object-position:50%_var(--crop)]"
                />
              )}
            </div>
          </Link>
        </Reveal>
        <Reveal>
          <div className="mt-6 grid gap-4 border-b border-line pb-8 md:grid-cols-2 md:items-end md:gap-10">
            {text.mediaLinkTitle ? (
              <h2 className="font-display text-4xl leading-none sm:text-6xl">{text.mediaLinkTitle}</h2>
            ) : (
              <span />
            )}
            <div className="flex flex-col items-start gap-3 md:items-end md:text-right">
              {text.mediaLinkText && <p className="max-w-sm whitespace-pre-line text-ink-soft">{text.mediaLinkText}</p>}
              <Link href={href} className={underline}>
                {text.mediaLinkLabel ?? catalogLabel}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </SectionBox>
  );
}