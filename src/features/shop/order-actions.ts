"use server";

import { revalidatePath } from "next/cache";
import { ordersHref, shopConfig } from "@/config/shop";
import { routes } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { getProfileById } from "@/features/profile/queries";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { field } from "@/lib/form";
import { getSiteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/form";
import { sendReceipt } from "./email";
import { resolveOrderFilter } from "./orders";
import { hashToken, newToken } from "./token";

function ok(message: string): ActionResult {
  return { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

// The Orders screen with the filter that was open.
function backOf(formData: FormData): string {
  return ordersHref(resolveOrderFilter(field(formData, "filter")));
}

function redirectWith(back: string, result: ActionResult): never {
  return result.ok ? redirectWithSaved(back, result.message) : redirectWithError(back, result.message);
}

// New doors: after a good result the screen must show the new data.
function refresh(result: ActionResult): ActionResult {
  if (result.ok) revalidatePath(routes.shop.split("?")[0]);
  return result;
}

// Sends the buyer a NEW download link by email. The old link stops working (only a hash is stored, so the old
// token cannot be shown again). For an order that "needs review" this also accepts it: it becomes paid.
// The email goes first: if it fails, nothing changes and the old link keeps working.
async function sendOrderLink(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const id = field(formData, "id");
  if (!id) return fail("The order id is missing.");

  const supabase = await createClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, email, status, amount_cents, paid_at, products(title, license_note)")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) return fail(`Could not read the order: ${error.message}`);
  if (!order) return fail("That order does not exist anymore.");
  if (order.status !== "paid" && order.status !== "needs_review") {
    return fail("Only paid orders, or orders that need review, can get a download link.");
  }

  const accept = order.status === "needs_review";
  const paidAt = accept || !order.paid_at ? new Date() : new Date(order.paid_at);
  if (!accept && paidAt.getTime() + shopConfig.grantDays * 86_400_000 < Date.now()) {
    return fail(`The ${shopConfig.grantDays} day download period of this order has ended.`);
  }

  const profile = await getProfileById(user.id);
  if (!profile) return fail("Your profile was not found.");
  const settings = await supabase.from("shop_settings").select("contact_email").eq("user_id", user.id).maybeSingle();
  const product = Array.isArray(order.products) ? order.products[0] : order.products;

  const token = newToken();
  const origin = (await getSiteUrl()).replace(/\/$/, "");
  const sent = await sendReceipt({
    to: order.email,
    orderId: order.id,
    title: product?.title ?? "Your order",
    priceCents: order.amount_cents,
    paidAt,
    orderUrl: `${origin}${routes.profile(profile.username)}/order/${token}`,
    license: product?.license_note ?? null,
    replyTo: settings.data?.contact_email ?? null,
  });
  if (!sent.ok) {
    return fail(`The email was not sent, so nothing changed and the old link still works. ${sent.error}`);
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update(
      accept
        ? { token_hash: hashToken(token), status: "paid", paid_at: paidAt.toISOString() }
        : { token_hash: hashToken(token) },
    )
    .eq("id", order.id)
    .eq("user_id", user.id)
    .in("status", ["paid", "needs_review"]);
  if (updateError) {
    return fail(
      `The email was sent, but the order could not be updated (${updateError.message}). The link in that email will not work. Press the button again.`,
    );
  }
  return ok(
    accept
      ? "Order accepted. The download link was sent to the buyer."
      : "A new download link was sent to the buyer. The old link no longer works.",
  );
}

// Marks an order as refunded and blocks its downloads. It does NOT move money: refund in the payment dashboard.
// requireTick: the old door wants the confirm box ticked. The new door asks for a held button instead.
async function refundOrder(formData: FormData, requireTick: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const id = field(formData, "id");
  if (!id) return fail("The order id is missing.");
  if (requireTick && formData.get("confirm") !== "on") {
    return fail("Tick the box to confirm that you want to mark this order as refunded.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status: "refunded" })
    .eq("id", id)
    .eq("user_id", user.id)
    .in("status", ["paid", "needs_review"])
    .select("id");
  if (error) return fail(`Could not save: ${error.message}`);
  if (!data || data.length === 0) {
    return fail("Only paid orders, or orders that need review, can be marked as refunded.");
  }
  return ok("Marked as refunded. Downloads are blocked. Remember to refund the money in your payment dashboard.");
}

// ---- Old doors: redirect with a message ----

export async function sendOrderLinkAction(formData: FormData): Promise<void> {
  redirectWith(backOf(formData), await sendOrderLink(formData));
}

export async function refundOrderAction(formData: FormData): Promise<void> {
  redirectWith(backOf(formData), await refundOrder(formData, true));
}

// ---- New doors: return the result, no redirect (Store, tab Orders) ----

export async function sendOrderLinkResult(formData: FormData): Promise<ActionResult> {
  return refresh(await sendOrderLink(formData));
}

export async function refundOrderResult(formData: FormData): Promise<ActionResult> {
  return refresh(await refundOrder(formData, false));
}