import type { Metadata } from "next";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { ShopOrders } from "@/components/admin/ShopOrders";
import { ShopProducts } from "@/components/admin/ShopProducts";
import { ShopSettingsForm } from "@/components/admin/ShopSettingsForm";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { resolveShopTab, shopConfig, shopHref } from "@/config/shop";
import { requireUser } from "@/features/auth/queries";
import {
  createProductResult,
  deleteProductResult,
  moveProductResult,
  saveProductResult,
  saveShopSettingsResult,
  setStockAction,
  signShopFileAction,
} from "@/features/shop/actions";
import { refundOrderResult, sendOrderLinkResult } from "@/features/shop/order-actions";
import { getOwnOrders, resolveOrderFilter } from "@/features/shop/orders";
import { emptySettings, getOwnProducts, getShopSettings } from "@/features/shop/queries";
import { signSiteUploadAction } from "@/features/site/actions";
import { savedText } from "@/lib/flash";

export const metadata: Metadata = { title: "Store" };

type Props = {
  searchParams: Promise<{
    error?: string;
    saved?: string;
    t?: string;
    tab?: string;
    edit?: string;
    new?: string;
    status?: string;
  }>;
};

const productActions = {
  create: createProductResult,
  save: saveProductResult,
  remove: deleteProductResult,
  move: moveProductResult,
  setStock: setStockAction,
  sign: signShopFileAction,
  signMedia: signSiteUploadAction,
};

export default async function ShopPage({ searchParams }: Props) {
  const { error, saved, t, tab: rawTab, edit, new: addRaw, status: rawStatus } = await searchParams;
  const tab = resolveShopTab(rawTab);
  const user = await requireUser();
  const formKey = `${tab}-${t ?? "initial"}`;
  const products = tab === "products" ? await getOwnProducts(user.id) : [];
  const settings = tab === "settings" ? await getShopSettings(user.id) : emptySettings;
  const filter = resolveOrderFilter(rawStatus);
  const orders = tab === "orders" ? await getOwnOrders(user.id, filter) : [];

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice key={t} tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice key={t} tone="ok">{savedText(saved)}</FlashNotice>}

      {tab === "products" && (
        <ShopProducts
          products={products}
          actions={productActions}
          base={shopHref("products")}
          editIds={parseEditIds(edit)}
          adding={addRaw !== undefined}
        />
      )}
      {tab === "orders" && (
        <>
          <ShopOrders
            orders={orders}
            filter={filter}
            editIds={parseEditIds(edit)}
            actions={{ sendLink: sendOrderLinkResult, refund: refundOrderResult }}
          />
          {orders.length >= shopConfig.ordersListMax && (
            <p className="text-xs text-ink-soft">Showing the newest {shopConfig.ordersListMax} orders.</p>
          )}
        </>
      )}
      {tab === "settings" && (
        <div className="max-w-2xl">
          <ShopSettingsForm key={formKey} action={saveShopSettingsResult} settings={settings} />
        </div>
      )}
    </div>
  );
}