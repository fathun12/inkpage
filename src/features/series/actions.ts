"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { isUuid, slugify } from "@/lib/article-doc";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { createClient } from "@/lib/supabase/server";
import { firstError } from "@/lib/validation";
import type { ActionResult } from "@/types/form";
import { seriesSchema } from "./schema";

type DbError = { code?: string; message: string };

function dbMessage(error: DbError): string {
  if (error.code === "42P01" || error.code === "PGRST205") {
    return "The database does not know series yet. Run the migration 20261127010000_articles_tags_series.sql in Supabase, then try again.";
  }
  return `Database error: ${error.message}`;
}

function ok(message: string): ActionResult {
  return { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

// Old doors turn the result into a redirect with a message.
function redirectWith(back: string, result: ActionResult): never {
  return result.ok ? redirectWithSaved(back, result.message) : redirectWithError(back, result.message);
}

// New doors: after a good result the screen must show the new data.
function refresh(result: ActionResult): ActionResult {
  if (result.ok) revalidatePath(routes.series.split("?")[0]);
  return result;
}

function readText(formData: FormData) {
  return seriesSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
  });
}

// ---- Cores: each one RETURNS the result. The doors at the end of the file use them. ----

async function createSeries(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = readText(formData);
  if (!parsed.success) return fail(firstError(parsed.error));

  const slug = slugify(parsed.data.title) || `series-${crypto.randomUUID().slice(0, 8)}`;
  const supabase = await createClient();
  const { error } = await supabase.from("series").insert({
    user_id: user.id,
    slug,
    title: parsed.data.title,
    description: parsed.data.description || null,
  });
  if (error) {
    return fail(
      error.code === "23505"
        ? `The address "${slug}" is already used by another series. Give this one another title.`
        : dbMessage(error),
    );
  }
  return ok("Series created.");
}

async function updateSeries(id: string, formData: FormData): Promise<ActionResult> {
  const user = await requireUser();
  if (!isUuid(id)) return fail("This series address is not valid.");
  const parsed = readText(formData);
  if (!parsed.success) return fail(firstError(parsed.error));
  const slug = slugify(String(formData.get("slug") ?? ""));
  if (!slug) return fail("The address needs at least one letter or number.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("series")
    .update({
      title: parsed.data.title,
      slug,
      description: parsed.data.description || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");
  if (error) {
    return fail(error.code === "23505" ? `The address "${slug}" is already used by another series.` : dbMessage(error));
  }
  if (!data || data.length === 0) return fail("This series no longer exists.");
  return ok("Series saved.");
}

// The articles stay. They only leave the series.
async function deleteSeries(id: string): Promise<ActionResult> {
  const user = await requireUser();
  if (!isUuid(id)) return fail("This series address is not valid.");
  const supabase = await createClient();
  const { data, error } = await supabase.from("series").delete().eq("id", id).eq("user_id", user.id).select("id");
  if (error) return fail(dbMessage(error));
  if (!data || data.length === 0) return fail("This series no longer exists.");
  return ok("Series deleted. Its articles are kept.");
}

// ---- Old doors: redirect with a message (kept for any screen that still sends the form the old way) ----

export async function createSeriesAction(formData: FormData): Promise<void> {
  redirectWith(routes.series, await createSeries(formData));
}

export async function updateSeriesAction(id: string, formData: FormData): Promise<void> {
  redirectWith(routes.series, await updateSeries(id, formData));
}

export async function deleteSeriesAction(id: string): Promise<void> {
  redirectWith(routes.series, await deleteSeries(id));
}

// ---- New doors: return the result, no redirect (Series) ----

export async function createSeriesResult(formData: FormData): Promise<ActionResult> {
  return refresh(await createSeries(formData));
}

export async function updateSeriesResult(id: string, formData: FormData): Promise<ActionResult> {
  return refresh(await updateSeries(id, formData));
}

export async function deleteSeriesResult(id: string): Promise<ActionResult> {
  return refresh(await deleteSeries(id));
}