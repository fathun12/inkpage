"use server";

import { revalidatePath } from "next/cache";
import { itemLimits, tabHref } from "@/config/item-data";
import { routes } from "@/config/site";
import { fileKey, readSite, siteMediaUrls } from "@/config/site-content";
import { requireUser } from "@/features/auth/queries";
import { findSitePaths, removeImages } from "@/features/media/upload";
import { getProfileById } from "@/features/profile/queries";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { field } from "@/lib/form";
import { detectLogo, readProjectItem } from "@/lib/item-data";
import { socialLabel } from "@/lib/social";
import { createClient } from "@/lib/supabase/server";
import { isHttpUrl } from "@/lib/validation";
import {
  downloadLogos,
  itemRatios,
  type Block,
  type BlockData,
  type ItemDownload,
  type ItemFile,
  type ItemLink,
  type ItemRatio,
} from "@/types/block";
import type { ActionResult } from "@/types/form";
import { fetchOgImage } from "./og";
import { sweepKeeping } from "./sweep";

// The description limit matches the block forms. Raising it needs a look at the database first.
const bodyMax = 500;

type Db = Awaited<ReturnType<typeof createClient>>;

function strings(formData: FormData, name: string): string[] {
  return formData.getAll(name).filter((x): x is string => typeof x === "string");
}

async function nextPosition(supabase: Db, userId: string): Promise<number> {
  const { data } = await supabase
    .from("blocks")
    .select("position")
    .eq("user_id", userId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  return ((data?.position as number | undefined) ?? -1) + 1;
}

async function findOwn(supabase: Db, userId: string, id: string): Promise<Block | null> {
  const { data } = await supabase.from("blocks").select("*").eq("id", id).eq("user_id", userId).maybeSingle();
  return (data as Block | null) ?? null;
}

function ok(message: string): ActionResult {
  return { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

// Add or save one Projects item: title, description, media list (order, ratio, credit),
// Download buttons, text links and where it shows. It RETURNS the result; the doors at the end of the file
// turn it into a redirect (old) or hand it back as it is (new).
// sweepOnFail: after a redirect a file that was uploaded but not saved is lost, so the old door deletes it on a failure.
// The new door keeps the panel open with the file still in the form, so on a failure nothing is deleted.
async function saveProject(formData: FormData, sweepOnFail: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const profile = await getProfileById(user.id);

  const abort = async (message: string): Promise<ActionResult> => {
    if (sweepOnFail) await sweepKeeping(user.id, siteMediaUrls(readSite(profile?.site)));
    return fail(message);
  };

  const supabase = await createClient();
  const id = field(formData, "id");
  let current: Block | null = null;
  if (id) {
    current = await findOwn(supabase, user.id, id);
    if (!current) return abort("Project not found.");
  }

  const title = field(formData, "title");
  if (!title) return abort("Title is required.");
  if (title.length > 80) return abort("Title can be at most 80 characters.");
  const body = field(formData, "body");
  if (body && body.length > bodyMax) return abort(`The description can be at most ${bodyMax} characters.`);

  const downloads: ItemDownload[] = [];
  // Own logos this project already has. A "keep" value from the form must be one of them.
  const ownLogos = new Set(
    current ? readProjectItem(current).downloads.flatMap((d) => (d.logoUrl ? [d.logoUrl] : [])) : [],
  );
  for (let i = 0; i < itemLimits.downloads; i++) {
    const url = field(formData, `dl_url_${i}`);
    if (!url) continue;
    if (!isHttpUrl(url)) return abort(`Download ${i + 1}: the link must start with http:// or https://`);
    const picked = field(formData, `dl_logo_${i}`);
    const logo = (downloadLogos as readonly string[]).includes(picked ?? "")
      ? (picked as ItemDownload["logo"])
      : detectLogo(url);

    // An own logo (uploaded just now, or kept from before) wins over the picked one.
    let logoUrl: string | null = null;
    const logoPath = field(formData, `dl_logo_file_${i}`);
    const logoKeep = field(formData, `dl_logo_keep_${i}`);
    if (logoPath) {
      if (!/\.(png|webp)$/.test(logoPath)) return abort(`Download ${i + 1}: the logo must be a PNG or WebP file.`);
      const foundLogo = await findSitePaths(user.id, [logoPath]);
      if ("error" in foundLogo) return abort(foundLogo.error);
      logoUrl = foundLogo.urls[0] ?? null;
    } else if (logoKeep && ownLogos.has(logoKeep)) {
      logoUrl = logoKeep;
    }
    downloads.push(logoUrl ? { url, logo, logoUrl } : { url, logo });
  }

  const links: ItemLink[] = [];
  for (let i = 0; i < itemLimits.links; i++) {
    const url = field(formData, `ln_url_${i}`);
    const label = field(formData, `ln_label_${i}`);
    if (!url) {
      if (label) return abort(`Text link ${i + 1} has a label but no address.`);
      continue;
    }
    if (!isHttpUrl(url)) return abort(`Text link ${i + 1}: the address must start with http:// or https://`);
    if (label && label.length > itemLimits.label) {
      return abort(`Text link ${i + 1}: the label can be at most ${itemLimits.label} characters.`);
    }
    links.push({ url, label: label ?? socialLabel(url) });
  }

  // Media: kept files and new uploads, in the order of the form.
  const oldUrls = new Set(current ? readProjectItem(current).files.map((f) => f.url) : []);
  const removed = new Set(strings(formData, "remove_files"));
  const addedPaths = strings(formData, "add_files");
  const found = await findSitePaths(user.id, addedPaths);
  if ("error" in found) return abort(found.error);
  const byPath = new Map(addedPaths.map((path, i) => [path, found.urls[i]] as const));

  const ordered: string[] = [];
  const put = (url: string | undefined) => {
    if (url && !ordered.includes(url)) ordered.push(url);
  };
  for (const token of strings(formData, "order_files")) {
    if (oldUrls.has(token) && !removed.has(token)) put(token);
    else put(byPath.get(token));
  }
  for (const url of oldUrls) if (!removed.has(url)) put(url);
  for (const url of byPath.values()) put(url);
  if (ordered.length > itemLimits.files) {
    return abort(`A project can hold up to ${itemLimits.files} media. Remove some first.`);
  }

  const files: ItemFile[] = ordered.map((url) => {
    const key = fileKey(url);
    const ratio = field(formData, `fratio__${key}`);
    return {
      url,
      ratio: (itemRatios as readonly string[]).includes(ratio ?? "") ? (ratio as ItemRatio) : "landscape",
      credit: field(formData, `fcredit__${key}`)?.slice(0, itemLimits.credit) ?? null,
    };
  });

  const data: BlockData = {};
  if (files.length > 0) data.files = files;
  if (downloads.length > 0) data.downloads = downloads;
  if (links.length > 0) data.links = links;
  if (formData.get("home") === "on") data.home = true;
  if (formData.get("showcase") === "on") data.showcase = true;
  // The media the Stack layouts show: the form sends the address of a kept file or the path of a new one.
  const stackToken = field(formData, "stack_media");
  const stackUrl = stackToken ? (oldUrls.has(stackToken) ? stackToken : byPath.get(stackToken)) : undefined;
  if (stackUrl && ordered.includes(stackUrl)) data.stackMedia = stackUrl;
  // Older card media is kept as it is.
  if (current?.data?.media) data.media = current.data.media;

  // image_url is empty from now on: an older cover image is now the first file of the list.
  const row = {
    page: "projects",
    title,
    body: body ?? null,
    image_url: null,
    data,
    is_visible: formData.get("visible") === "on",
  };

  if (current) {
    const { error } = await supabase.from("blocks").update(row).eq("id", current.id).eq("user_id", user.id);
    if (error) return abort(`Could not save the project: ${error.message}`);
  } else {
    const position = await nextPosition(supabase, user.id);
    const { error } = await supabase
      .from("blocks")
      .insert({ user_id: user.id, type: "project", position, ...row });
    if (error) return abort(`Could not add the project: ${error.message}`);
  }

  await removeImages(user.id, [...oldUrls].filter((url) => !ordered.includes(url)));
  await sweepKeeping(user.id, siteMediaUrls(readSite(profile?.site)));
  return ok(current ? "Project saved." : "Project added.");
}

// Add or save one Writing item: a link to an article with an optional image and short text.
// Returns the result, like saveProject (see there for sweepOnFail).
async function saveWriting(formData: FormData, sweepOnFail: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const profile = await getProfileById(user.id);

  const abort = async (message: string): Promise<ActionResult> => {
    if (sweepOnFail) await sweepKeeping(user.id, siteMediaUrls(readSite(profile?.site)));
    return fail(message);
  };

  const supabase = await createClient();
  const id = field(formData, "id");
  let current: Block | null = null;
  if (id) {
    current = await findOwn(supabase, user.id, id);
    if (!current) return abort("Writing item not found.");
  }

  const title = field(formData, "title");
  if (!title) return abort("Title is required.");
  if (title.length > 300) return abort("Title can be at most 300 characters.");
  const url = field(formData, "url");
  if (!url || !isHttpUrl(url)) return abort("The link is required and must start with http:// or https://");
  const body = field(formData, "body");
  if (body && body.length > bodyMax) return abort(`The text can be at most ${bodyMax} characters.`);

  const oldImage = current?.image_url ?? null;
  const addedPaths = strings(formData, "add_wimg");
  const found = await findSitePaths(user.id, addedPaths);
  if ("error" in found) return abort(found.error);
  const dropped = oldImage !== null && strings(formData, "remove_wimg").includes(oldImage);
  const imageUrl = found.urls.length > 0 ? found.urls[found.urls.length - 1] : dropped ? null : oldImage;

  const data: BlockData = { ...(current?.data ?? {}) };
  if (formData.get("home") === "on") data.home = true;
  else delete data.home;
  if (formData.get("journal") === "on") data.journal = true;
  else delete data.journal;

  // No uploaded image: read the image of the link (og:image). An uploaded image always wins.
  let note = "";
  if (imageUrl) {
    delete data.og;
  } else if (formData.get("refresh_og") === "on" || !data.og || current?.url !== url) {
    const og = await fetchOgImage(url);
    if (og) data.og = og;
    else {
      delete data.og;
      note = " No image found on the link: upload one yourself.";
    }
  }

  const row = {
    page: "writing",
    title,
    url,
    body: body ?? null,
    image_url: imageUrl,
    data,
    is_visible: formData.get("visible") === "on",
  };

  if (current) {
    const { error } = await supabase.from("blocks").update(row).eq("id", current.id).eq("user_id", user.id);
    if (error) return abort(`Could not save the item: ${error.message}`);
  } else {
    const position = await nextPosition(supabase, user.id);
    const { error } = await supabase
      .from("blocks")
      .insert({ user_id: user.id, type: "link", position, ...row });
    if (error) return abort(`Could not add the item: ${error.message}`);
  }

  if (oldImage && oldImage !== imageUrl) await removeImages(user.id, [oldImage]);
  await sweepKeeping(user.id, siteMediaUrls(readSite(profile?.site)));
  return ok(`${current ? "Writing item saved." : "Writing item added."}${note}`);
}

function redirectWith(path: string, result: ActionResult): never {
  return result.ok ? redirectWithSaved(path, result.message) : redirectWithError(path, result.message);
}

// ---- Old doors: redirect with a message (kept for any screen that still sends the form the old way) ----

export async function saveProjectAction(formData: FormData): Promise<void> {
  redirectWith(tabHref("projects"), await saveProject(formData, true));
}

export async function saveWritingAction(formData: FormData): Promise<void> {
  redirectWith(tabHref("writing"), await saveWriting(formData, true));
}

// ---- New doors: return the result, no redirect (Pages, tabs Projects and Writing) ----

export async function saveProjectResult(formData: FormData): Promise<ActionResult> {
  const result = await saveProject(formData, false);
  if (result.ok) revalidatePath(routes.pages.split("?")[0]);
  return result;
}

export async function saveWritingResult(formData: FormData): Promise<ActionResult> {
  const result = await saveWriting(formData, false);
  if (result.ok) revalidatePath(routes.pages.split("?")[0]);
  return result;
}