import { ShopPageForm } from "@/components/admin/ShopPageForm";
import type { SiteSettings } from "@/config/site-content";
import { requireUser } from "@/features/auth/queries";
import { getPublicShop } from "@/features/shop/public";
import type { ResultAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";

// The Shop tab of Pages. It reads the active products so Featured products can be picked from them.
export async function ShopTab({ action, sign, site }: { action: ResultAction; sign: VideoSignAction; site: SiteSettings }) {
  const user = await requireUser();
  const { products } = await getPublicShop(user.id);
  return (
    <ShopPageForm
      action={action}
      sign={sign}
      site={site}
      products={products.map((p) => ({ id: p.id, title: p.title }))}
    />
  );
}