"use server";

import type { DirectKind } from "@/config/media";
import { requireUser } from "@/features/auth/queries";
import type { ActionResult } from "@/types/form";
import type { VideoSignInput, VideoSignResult } from "@/types/media";
import { discardDirectUpload, signDirectUpload } from "./upload";

// Called by the browser before it uploads a small picture (Links card photo, card media, avatar) straight to storage.
export async function signDirectUploadAction(kind: DirectKind, input: VideoSignInput): Promise<VideoSignResult> {
  const user = await requireUser();
  return signDirectUpload(user.id, kind, input);
}

// The Discard button: deletes the picture from storage right away (R2 or Supabase).
export async function discardDirectUploadAction(kind: DirectKind, path: string): Promise<ActionResult> {
  const user = await requireUser();
  const problem = await discardDirectUpload(user.id, kind, typeof path === "string" ? path : "");
  return problem ? { ok: false, message: problem } : { ok: true, message: "Discarded. The file is deleted." };
}