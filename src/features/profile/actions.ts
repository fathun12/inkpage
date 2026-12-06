"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { routes, siteConfig } from "@/config/site";
import { requireUser } from "@/features/auth/queries";
import { findDirectUpload, removeImages, sweepDirectFolders } from "@/features/media/upload";
import { redirectWithError } from "@/lib/flash";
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
// The browser uploads the avatar as soon as it is picked; the form carries its storage path (add_avatar).
// When saving fails the file stays in the form, so a second try needs no new upload.
async function updateProfile(formData: FormData): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    display_name: field(formData, "display_name"),
    bio: field(formData, "bio"),
  });
  if (!parsed.success) return fail(firstError(parsed.error));

  const current = await getProfileById(user.id);
  const oldAvatar = current?.avatar_url ?? null;
  const avatarPath = field(formData, "add_avatar");

  let avatarUrl = oldAvatar;
  if (avatarPath) {
    const found = await findDirectUpload(user.id, "avatar", avatarPath);
    if ("error" in found) return fail(found.error);
    avatarUrl = found.url;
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
  if (error) return fail(`Could not save: ${error.message}`);

  await removeImages(user.id, [avatarUrl !== oldAvatar ? oldAvatar : null]);
  await sweepDirectFolders(user.id, ["avatar"], avatarUrl ? [avatarUrl] : []);
  return ok("Profile saved.");
}

// The door for Profile: returns the result, no redirect.
export async function updateProfileResult(formData: FormData): Promise<ActionResult> {
  const result = await updateProfile(formData);
  if (result.ok) revalidatePath(routes.profileEdit.split("?")[0]);
  return result;
}