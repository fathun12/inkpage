"use client";

import { usePathname } from "next/navigation";
import { NewsBar, type NewsProps } from "./NewsBar";

type Props = {
  // The Home address of the owner (/zdtzer0). On the main domain the pathname has no owner name.
  home: string;
  // The bar of every page.
  main: NewsProps;
  // The bar of the Shop page: its own bar, false = no bar there, null = the same bar as every other page.
  shop: NewsProps | false | null;
};

// Picks the news bar of the page that is open. Only /shop (not a product, not the Catalog) can have its own.
export function SiteNewsBar({ home, main, shop }: Props) {
  const pathname = usePathname();
  const here = pathname.startsWith(`${home}/`) ? pathname.slice(home.length) : pathname;
  if (here === "/shop") {
    if (shop === false) return null;
    if (shop) return <NewsBar {...shop} />;
  }
  return <NewsBar {...main} />;
}