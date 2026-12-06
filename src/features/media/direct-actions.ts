"use server";

import type { DirectKind } from "@/config/media";
import { requireUser } from "@/features/auth/queries";
import type { VideoSignInput, VideoSignResult } from "@/types/media";
import { signDirectUpload } from "./upload";

// Called by the browser before it uploads a small picture (Links card photo, card media, avatar) straight to storage.
export async function signDirectUploadAction(kind: DirectKind, input: VideoSignInput): Promise<VideoSignResult> {
  const user = await requireUser();
  return signDirectUpload(user.id, kind, input);
}