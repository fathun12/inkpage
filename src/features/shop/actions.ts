"use server";

import { revalidatePath } from "next/cache";
import { shopConfig, shopHref } from "@/config/shop";
import { routes } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { field } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/form";
import type { AddedShopFile, ShopSignInput, ShopSignResult } from "@/types/shop";
import { readProductForm, readSettingsForm } from "./schema";
import { readProductMedia, sweepSiteFiles } from "./media";
import { listProductObjects, signShopFile, sweepProductFiles } from "./upload";

type Db = Awaited<ReturnType<typeof createClient>>;

function dbMessage(error: { code?: string; message: string }): string {
  if (error.code === "42P01" || error.code === "PGRST205") {
    return "The shop tables do not exist yet. Run the newest migration (20261124020000_shop_foundation.sql) in Supabase, then try again.";
  }
  return `Could not save: ${error.message}`;
}

function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return slug || "product";
}

// The slug is made once, from the title, and stays the same when the title changes (stable links).
async function uniqueSlug(supabase: Db, userId: string, title: string): Promise<string> {
  const base = slugify(title);
  const { data } = await supabase.from("products").select("slug").eq("user_id", userId).like("slug", `${base}%`);
  const taken = new Set((data ?? []).map((row: { slug: string }) => row.slug));
  // "catalog" is the address of the Catalog page (/shop/catalog), so no product can use it.
  taken.add("catalog");
  if (!taken.has(base)) return base;
  for (let i = 2; i < 1000; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now()}`;
}

async function savedPaths(supabase: Db, productId: string): Promise<string[]> {
  const { data } = await supabase.from("product_files").select("path").eq("product_id", productId);
  return (data ?? []).map((row: { path: string }) => row.path);
}

function ok(message: string, href?: string): ActionResult {
  return href ? { ok: true, message, href } : { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

// Old doors turn the result into a redirect with a message.
function redirectWith(back: string, result: ActionResult): never {
  if (result.ok) return redirectWithSaved(result.href ?? back, result.message);
  return redirectWithError(back, result.message);
}

// Where an old door sends the browser: the open product, or the list when no id came.
function backOf(formData: FormData): string {
  const id = field(formData, "id");
  return id ? shopHref("products", id) : shopHref("products");
}

// New doors: after a good result the screen must show the new data.
function refresh(result: ActionResult): ActionResult {
  if (result.ok) revalidatePath(routes.shop.split("?")[0]);
  return result;
}

// Called by the browser before it uploads a file straight to the private bucket.
export async function signShopFileAction(input: ShopSignInput): Promise<ShopSignResult> {
  const user = await requireUser();
  return signShopFile(user.id, input);
}

// ---- Cores: each one RETURNS the result. The doors at the end of the file use them. ----
// sweepOnFail: after a redirect a file that was uploaded but not saved is lost, so the old door deletes it on a
// failure. The new door keeps the panel open with the file still in the form, so on a failure nothing is deleted.

async function createProduct(formData: FormData, sweepOnFail: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const read = readProductForm(formData);
  if ("error" in read) return fail(read.error);

  const supabase = await createClient();
  const { data: last } = await supabase
    .from("products")
    .select("position")
    .eq("user_id", user.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const slug = await uniqueSlug(supabase, user.id, read.data.title);
  const media = await readProductMedia(user.id, formData, []);
  if ("error" in media) {
    if (sweepOnFail) await sweepSiteFiles(user.id);
    return fail(media.error);
  }
  const { data, error } = await supabase
    .from("products")
    .insert({ user_id: user.id, slug, position: (last?.position ?? -1) + 1, ...read.data, media: media.list })
    .select("id")
    .single();
  if (error || !data) {
    if (sweepOnFail) await sweepSiteFiles(user.id);
    return fail(dbMessage(error ?? { message: "No row came back." }));
  }
  await sweepSiteFiles(user.id);
  return ok("Product created. You can add files now.", shopHref("products", data.id));
}

async function saveProduct(formData: FormData, sweepOnFail: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const id = field(formData, "id");
  if (!id) return fail("The product id is missing.");
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("id, media")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!product) return fail("That product does not exist anymore.");

  const abort = async (message: string): Promise<ActionResult> => {
    if (sweepOnFail) {
      await sweepProductFiles(user.id, id, await savedPaths(supabase, id));
      await sweepSiteFiles(user.id);
    }
    return fail(message);
  };

  const read = readProductForm(formData);
  if ("error" in read) return abort(read.error);
  const media = await readProductMedia(user.id, formData, product.media);
  if ("error" in media) return abort(media.error);

  const prefix = `${user.id}/${id}/`;
  const added: AddedShopFile[] = [];
  for (const raw of formData.getAll("add_file")) {
    if (typeof raw !== "string") continue;
    try {
      const file = JSON.parse(raw) as Partial<AddedShopFile>;
      if (
        typeof file.path === "string" &&
        file.path.startsWith(prefix) &&
        !file.path.slice(prefix.length).includes("/") &&
        typeof file.name === "string" &&
        file.name.trim() !== ""
      ) {
        added.push({
          path: file.path,
          name: file.name.slice(0, shopConfig.limits.fileName),
          size: Number.isFinite(file.size) ? Number(file.size) : 0,
        });
      }
    } catch {
      // Not a file we know: ignore it.
    }
  }
  const removeIds = new Set(formData.getAll("remove_file").filter((x): x is string => typeof x === "string"));

  const { data: existing } = await supabase.from("product_files").select("id, position").eq("product_id", id);
  const rows = (existing ?? []) as { id: string; position: number }[];
  const kept = rows.filter((row) => !removeIds.has(row.id));
  if (kept.length + added.length > shopConfig.limits.files) {
    return abort(`A product can hold up to ${shopConfig.limits.files} files. Remove some first.`);
  }

  if (added.length > 0) {
    const present = new Set(await listProductObjects(user.id, id));
    const missing = added.find((file) => !present.has(file.path));
    if (missing) return abort(`${missing.name} was not uploaded. Choose it again.`);
  }

  const { error: updateError } = await supabase
    .from("products")
    .update({ ...read.data, media: media.list, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);
  if (updateError) return abort(dbMessage(updateError));

  if (removeIds.size > 0) {
    const { error } = await supabase.from("product_files").delete().in("id", [...removeIds]).eq("product_id", id);
    if (error) return abort(dbMessage(error));
  }
  if (added.length > 0) {
    const start = kept.reduce((max, row) => Math.max(max, row.position), -1) + 1;
    const { error } = await supabase.from("product_files").insert(
      added.map((file, i) => ({
        product_id: id,
        user_id: user.id,
        path: file.path,
        name: file.name,
        size_bytes: file.size,
        position: start + i,
      })),
    );
    if (error) return abort(dbMessage(error));
  }

  await sweepProductFiles(user.id, id, await savedPaths(supabase, id));
  await sweepSiteFiles(user.id);
  return ok("Product saved.");
}

// requireTick: the old door wants the confirm box ticked. The new door asks for a held button instead.
async function deleteProduct(formData: FormData, requireTick: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const id = field(formData, "id");
  if (!id) return fail("The product id is missing.");
  if (requireTick && formData.get("confirm") !== "on") {
    return fail("Tick the box to confirm that you want to delete this product.");
  }

  const supabase = await createClient();
  const { count, error: countError } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id)
    .eq("user_id", user.id);
  if (countError) return fail(dbMessage(countError));
  if ((count ?? 0) > 0) {
    return fail("This product already has orders, so it cannot be deleted. Set its status to Archived instead.");
  }

  const paths = await listProductObjects(user.id, id);
  const { error } = await supabase.from("products").delete().eq("id", id).eq("user_id", user.id);
  if (error) return fail(dbMessage(error));
  if (paths.length > 0) await supabase.storage.from(shopConfig.bucket).remove(paths);
  await sweepSiteFiles(user.id);
  return ok("Product deleted.", shopHref("products"));
}

async function moveProduct(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const id = field(formData, "id");
  const dir = field(formData, "dir");
  if (!id || (dir !== "up" && dir !== "down")) return fail("That move is not valid.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, position")
    .eq("user_id", user.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) return fail(dbMessage(error));

  const list = (data ?? []) as { id: string; position: number }[];
  const from = list.findIndex((p) => p.id === id);
  const to = dir === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= list.length) return ok("Order saved.");

  const order = [...list];
  [order[from], order[to]] = [order[to], order[from]];
  for (let i = 0; i < order.length; i++) {
    if (order[i].position === i) continue;
    const { error: moveError } = await supabase
      .from("products")
      .update({ position: i })
      .eq("id", order[i].id)
      .eq("user_id", user.id);
    if (moveError) return fail(dbMessage(moveError));
  }
  return ok("Order saved.");
}

async function saveShopSettings(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const read = readSettingsForm(formData);
  if ("error" in read) return fail(read.error);

  const supabase = await createClient();
  const { error } = await supabase
    .from("shop_settings")
    .upsert({ user_id: user.id, ...read.data, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) return fail(dbMessage(error));
  return ok("Settings saved.");
}

// ---- Old doors: redirect with a message (kept for any screen that still sends the form the old way) ----

export async function createProductAction(formData: FormData): Promise<void> {
  redirectWith(shopHref("products"), await createProduct(formData, true));
}

export async function saveProductAction(formData: FormData): Promise<void> {
  redirectWith(backOf(formData), await saveProduct(formData, true));
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  redirectWith(backOf(formData), await deleteProduct(formData, true));
}

export async function moveProductAction(formData: FormData): Promise<void> {
  redirectWith(shopHref("products"), await moveProduct(formData));
}

export async function saveShopSettingsAction(formData: FormData): Promise<void> {
  redirectWith(shopHref("settings"), await saveShopSettings(formData));
}

// Quick refill from the product list. Empty = unlimited. (No screen uses it now.)
export async function setStockAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const back = shopHref("products");
  const id = field(formData, "id");
  if (!id) return redirectWithError(back, "The product id is missing.");

  const text = field(formData, "stock");
  let stock: number | null = null;
  if (text !== undefined) {
    if (!/^\d+$/.test(text) || Number(text) > shopConfig.limits.maxStock) {
      return redirectWithError(back, "Stock must be a whole number, or empty for unlimited.");
    }
    stock = Number(text);
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ stock, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return redirectWithError(back, dbMessage(error));
  redirectWithSaved(back, "Stock saved.");
}

// ---- New doors: return the result, no redirect (Store, tabs Products and Settings) ----

export async function createProductResult(formData: FormData): Promise<ActionResult> {
  return refresh(await createProduct(formData, false));
}

export async function saveProductResult(formData: FormData): Promise<ActionResult> {
  return refresh(await saveProduct(formData, false));
}

export async function deleteProductResult(formData: FormData): Promise<ActionResult> {
  return refresh(await deleteProduct(formData, false));
}

export async function moveProductResult(formData: FormData): Promise<ActionResult> {
  return refresh(await moveProduct(formData));
}

export async function saveShopSettingsResult(formData: FormData): Promise<ActionResult> {
  return refresh(await saveShopSettings(formData));
}