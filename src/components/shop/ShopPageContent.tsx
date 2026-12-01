import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";
import { DesignHeading } from "@/components/site/DesignHeading";
import { PageIntro } from "@/components/site/PageIntro";
import { Reveal } from "@/components/site/Reveal";
import { SectionBox } from "@/components/site/SectionBox";
import {
  shopGridCols,
  shopWidthClass,
  type ShopPageStyle,
  type ShopProductView,
  type ShopWidth,
} from "@/config/shop-page-style";
import { productState } from "@/lib/shop-status";
import type { Product } from "@/types/shop";
import { Line } from "./HomeShop";
import { ProductCard } from "./ProductCard";
import { ProductGrid } from "./ProductGrid";
import { ProductMedia } from "./ProductMedia";

const textLink =
  "font-mono text-xs uppercase tracking-widest underline decoration-accent decoration-1 underline-offset-4 transition-colors duration-(--dur-base) hover:text-accent";

// The three tiles of one editorial row: different widths, different photo shapes, and lower or higher starts.
const spans = ["col-span-2 md:col-span-5", "md:col-span-3 md:mt-24", "md:col-span-4 md:mt-10"];
const shapes = ["4 / 5", "3 / 4", "1 / 1"];

function EditorialItem({ product, open, href, aspect, eager }: { product: Product; open: boolean; href: string; aspect: string; eager: boolean }) {
  const state = productState(product, open);
  const cover = product.media[0];
  return (
    <Link href={href} className="group block">
      {cover ? (
        <ProductMedia url={cover} alt={product.title} aspect={aspect} eager={eager} />
      ) : (
        <div aria-hidden className="w-full border border-line bg-surface" style={{ aspectRatio: aspect }} />
      )}
      <span className="mt-4 block font-display text-2xl leading-tight underline-offset-4 group-hover:underline">
        {product.title}
      </span>
      <span className="mt-1 block font-mono text-xs uppercase tracking-widest text-ink-soft">
        {state.price}
        {state.note ? ` · ${state.note}` : ""}
      </span>
    </Link>
  );
}

// The product cards. rows = 0 shows all of them (the Catalog). Otherwise only that many rows show:
// Grid cuts with CSS (the number of cards per row changes with the screen), Editorial has 3 cards per row.
export function ProductsBlock({
  products,
  open,
  base,
  width,
  view = "grid",
  rows = 0,
}: {
  products: Product[];
  open: boolean;
  base: string;
  width: ShopWidth;
  view?: ShopProductView;
  rows?: number;
}) {
  if (view === "line") {
    return (
      <div className="site-pb">
        <Line products={products} open={open} base={base} seconds={3} />
      </div>
    );
  }

  if (view === "editorial") {
    const shown = rows > 0 ? products.slice(0, rows * 3) : products;
    return (
      <ul className={`grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-12 md:gap-x-10 site-pb ${shopWidthClass[width]}`}>
        {shown.map((product, i) => (
          <li key={product.id} className={spans[i % 3]}>
            <Reveal delay={(i % 3) * 100}>
              <EditorialItem
                product={product}
                open={open}
                href={`${base}/${product.slug}`}
                aspect={shapes[i % 3]}
                eager={i === 0}
              />
            </Reveal>
          </li>
        ))}
      </ul>
    );
  }

  if (width === "centered" && rows === 0) return <ProductGrid products={products} open={open} base={base} />;

  const capped = rows > 0;
  return (
    <ul
      className={`grid gap-x-8 site-pb ${capped ? "overflow-hidden [grid-auto-rows:0px] [grid-template-rows:repeat(var(--rows),auto)]" : "gap-y-12"} ${shopWidthClass[width]} ${shopGridCols[width]}`}
      style={capped ? ({ "--rows": rows } as CSSProperties) : undefined}
    >
      {products.map((product, i) => (
        <li key={product.id} className={capped ? "pb-12" : undefined}>
          <Reveal delay={(i % 4) * 80} className="h-full">
            <ProductCard product={product} open={open} href={`${base}/${product.slug}`} eager={i === 0} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

// The title of the Shop page and the text under it. With the original choices (Centered, Default font, Auto size)
// it is the same PageIntro as always. Any other choice draws it like the Shop section of Home (DesignHeading);
// Auto size then keeps a big title, because the title of this page was always big.
export function ShopTitle({
  title,
  intro,
  style,
}: {
  title: string;
  intro: ComponentProps<typeof PageIntro>["intro"];
  style: ShopPageStyle;
}) {
  const custom =
    style.productsTitleAlign !== "center" ||
    style.productsTitleFont !== "default" ||
    style.productsTitleSize !== "auto" ||
    style.productsIntroFont !== "default" ||
    style.productsIntroSize !== "auto";
  if (!custom) return <PageIntro title={title} intro={intro} />;
  return (
    <div className="site-pt">
      <DesignHeading
        title={title}
        href={null}
        intro={intro ?? null}
        align={style.productsTitleAlign}
        font={style.productsTitleFont}
        size={
          style.productsTitleSize === "auto" && style.productsTitleFont === "default" ? "large" : style.productsTitleSize
        }
        introFont={style.productsIntroFont}
        introSize={style.productsIntroSize}
      />
    </div>
  );
}

type Props = {
  products: Product[];
  open: boolean;
  base: string;
  catalogLabel: string;
  style: ShopPageStyle;
};

// The Products section of the Shop page: a link to the Catalog, then the cards. Show, space, background,
// divider line, width, layout and rows come from Customize, page Shop.
export function ShopProducts({ products, open, base, catalogLabel, style }: Props) {
  const setting = style.sections.products;
  const width = style.widths.products;
  if (setting.hidden) return null;
  return (
    <SectionBox setting={setting}>
      {products.length > 0 ? (
        <>
          <div className={`${shopWidthClass[width]} pb-6 text-right`}>
            <Link href={`${base}/catalog`} className={textLink}>
              {catalogLabel} →
            </Link>
          </div>
          <ProductsBlock
            products={products}
            open={open}
            base={base}
            width={width}
            view={style.productsView}
            rows={style.productsRows}
          />
        </>
      ) : (
        <p className="mx-auto max-w-5xl px-5 pb-24 text-ink-soft sm:px-8">Nothing here yet.</p>
      )}
    </SectionBox>
  );
}