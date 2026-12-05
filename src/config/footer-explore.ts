// Explore column of the footer in the Pinned curtain: the menu in short groups, so the column is not long.
// Pages (everything else), Writing (essays, articles) and Product (the shop). A group with no item is left out.
// An item goes to a group by its address and its label. To move an item, change the words below.
export type ExploreItem = { label: string; href: string };
export type ExploreGroup = { id: string; title: string; items: ExploreItem[] };

const writing = /essay|article|writing/i;
const product = /shop|product|store/i;

export function exploreGroups(nav: ExploreItem[]): ExploreGroup[] {
  const pages: ExploreItem[] = [];
  const words: ExploreItem[] = [];
  const goods: ExploreItem[] = [];
  for (const item of nav) {
    const key = `${item.href} ${item.label}`;
    if (writing.test(key)) words.push(item);
    else if (product.test(key)) goods.push(item);
    else pages.push(item);
  }
  return [
    { id: "pages", title: "Pages", items: pages },
    { id: "writing", title: "Writing", items: words },
    { id: "product", title: "Product", items: goods },
  ].filter((group) => group.items.length > 0);
}