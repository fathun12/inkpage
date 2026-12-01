import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductsBlock } from "@/components/shop/ShopPageContent";
import { PageIntro } from "@/components/site/PageIntro";
import { shopWidthClass } from "@/config/shop-page-style";
import { readSite } from "@/config/site-content";
import { readSiteStyle } from "@/config/site-style";
import { routes } from "@/config/site";
import { getProfileByUsername } from "@/features/profile/queries";
import { getPublicShop } from "@/features/shop/public";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) return { title: "Not found" };
  const site = readSite(profile.site);
  return { title: `${site.shopPage.catalogLabel ?? "Catalog"} · ${profile.display_name}` };
}

// Every active product, with a search box. The search word is in the address (?q=), so a result can be shared.
export default async function CatalogPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { q } = await searchParams;
  const profile = await getProfileByUsername(slug.toLowerCase());
  if (!profile) notFound();

  const { settings, products } = await getPublicShop(profile.id);
  const site = readSite(profile.site);
  const style = readSiteStyle(profile.site_style).shopPage;
  const base = routes.section(profile.username, "shop");
  const width = style.widths.products;

  const raw = Array.isArray(q) ? q[0] : q;
  const term = (raw ?? "").trim().slice(0, 80);
  const needle = term.toLowerCase();
  const found = needle
    ? products.filter((p) => `${p.title} ${p.description ?? ""}`.toLowerCase().includes(needle))
    : products;

  return (
    <>
      <PageIntro
        title={site.shopPage.catalogLabel ?? "Catalog"}
        intro={settings.is_open ? null : "The shop is closed right now."}
      />
      <div className={`${shopWidthClass[width]} pb-10`}>
        <form method="get" role="search" className="flex items-end gap-4 border-b border-ink">
          <input
            type="search"
            name="q"
            defaultValue={term}
            placeholder="Search the products"
            aria-label="Search the products"
            maxLength={80}
            className="w-full min-w-0 bg-transparent py-3 font-display text-2xl outline-none placeholder:text-ink-soft"
          />
          <button
            type="submit"
            className="shrink-0 pb-3 font-mono text-xs uppercase tracking-widest underline decoration-accent decoration-1 underline-offset-4 hover:text-accent"
          >
            Search
          </button>
        </form>
        <div className="mt-3 flex items-baseline justify-between gap-4 font-mono text-xs uppercase tracking-widest text-ink-soft">
          <span>{term ? `${found.length} found` : `${products.length} products`}</span>
          <Link href={base} className="underline underline-offset-4 hover:text-ink">
            ← Shop
          </Link>
        </div>
      </div>
      {found.length > 0 ? (
        <ProductsBlock products={found} open={settings.is_open} base={base} width={width} />
      ) : (
        <p className="mx-auto max-w-5xl px-5 pb-24 text-ink-soft sm:px-8">
          {term ? `No product matches "${term}".` : "Nothing here yet."}
        </p>
      )}
    </>
  );
}