import Link from "next/link";
import { Reveal } from "@/components/site/Reveal";
import { SectionBox } from "@/components/site/SectionBox";
import { shopGridCols, shopWidthClass, type ShopPageStyle, type ShopWidth } from "@/config/shop-page-style";
import type { Product } from "@/types/shop";
import { ProductCard } from "./ProductCard";
import { ProductGrid } from "./ProductGrid";

const textLink =
  "font-mono text-xs uppercase tracking-widest underline decoration-accent decoration-1 underline-offset-4 transition-colors duration-(--dur-base) hover:text-accent";

// The product cards. Centered is the original grid; Wide and Full width use more columns.
export function ProductsBlock({
  products,
  open,
  base,
  width,
}: {
  products: Product[];
  open: boolean;
  base: string;
  width: ShopWidth;
}) {
  if (width === "centered") return <ProductGrid products={products} open={open} base={base} />;
  return (
    <ul className={`grid gap-x-8 gap-y-12 site-pb ${shopWidthClass[width]} ${shopGridCols[width]}`}>
      {products.map((product, i) => (
        <li key={product.id}>
          <Reveal delay={(i % 4) * 80} className="h-full">
            <ProductCard product={product} open={open} href={`${base}/${product.slug}`} eager={i === 0} />
          </Reveal>
        </li>
      ))}
    </ul>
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
// divider line and width come from Customize, page Shop.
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
          <ProductsBlock products={products} open={open} base={base} width={width} />
        </>
      ) : (
        <p className="mx-auto max-w-5xl px-5 pb-24 text-ink-soft sm:px-8">Nothing here yet.</p>
      )}
    </SectionBox>
  );
}