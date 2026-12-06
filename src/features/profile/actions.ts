"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes, siteConfig } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { filesFrom, removeImages, uploadImage } from "@/features/media/upload";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { field } from "@/lib/form";
import { createClient } from "@/lib/supabase/server";
import { firstError } from "@/lib/validation";
import type { ActionResult } from "@/types/form";
import { getProfileById } from "./queries";
import { profileSchema, setupSchema } from "./schema";

function ok(message: string): ActionResult {
  return { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

export async function createProfileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = setupSchema.safeParse({
    username: field(formData, "username"),
    display_name: field(formData, "display_name"),
  });
  if (!parsed.success) return redirectWithError(routes.setup, firstError(parsed.error));

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .insert({ id: user.id, ...parsed.data, theme: siteConfig.defaultTheme });
  if (error) {
    return redirectWithError(
      routes.setup,
      error.code === "23505" ? "That username is taken." : "Could not create your page. Try again.",
    );
  }
  redirect(routes.admin);
}

// Profile only: name, bio, avatar. Theme and background are saved by features/appearance.
// The avatar goes up with the form. When saving fails, the uploaded copy is deleted again; the file is still in the
// form, so a second try uploads it again. That is why there is no sweepOnFail here.
async function updateProfile(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    display_name: field(formData, "display_name"),
    bio: field(formData, "bio"),
  });
  if (!parsed.success) return fail(firstError(parsed.error));

  const current = await getProfileById(user.id);
  const oldAvatar = current?.avatar_url ?? null;
  const avatarFile = filesFrom(formData, "avatar")[0];

  let avatarUrl = oldAvatar;
  const fresh: string[] = [];
  if (avatarFile) {
    const result = await uploadImage(user.id, avatarFile);
    if ("error" in result) return fail(result.error);
    avatarUrl = result.url;
    fresh.push(result.url);
  } else if (formData.get("remove_avatar") === "on") {
    avatarUrl = null;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.display_name,
      bio: parsed.data.bio ?? null,
      avatar_url: avatarUrl,
    })
    .eq("id", user.id);
  if (error) {
    await removeImages(user.id, fresh);
    return fail(`Could not save: ${error.message}`);
  }

  await removeImages(user.id, [avatarUrl !== oldAvatar ? oldAvatar : null]);
  return ok("Profile saved.");
}

// Old door: redirect with a message (kept, no screen uses it now).
export async function updateProfileAction(formData: FormData): Promise<void> {
  const result = await updateProfile(formData);
  if (result.ok) return redirectWithSaved(routes.profileEdit, result.message);
  return redirectWithError(routes.profileEdit, result.message);
}

// New door: returns the result, no redirect (Profile).
export async function updateProfileResult(formData: FormData): Promise<ActionResult> {
  const result = await updateProfile(formData);
  if (result.ok) revalidatePath(routes.profileEdit.split("?")[0]);
  return result;
}