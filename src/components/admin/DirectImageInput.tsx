"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useCrop } from "@/components/ui/CropDialog";
import { Input } from "@/components/ui/Field";
import { cropPresets, cropQuality, type CropKind } from "@/config/crops";
import { mediaConfig, type DirectKind } from "@/config/media";
import { uploadToSignedPath } from "@/lib/direct-upload";
import { loadImage, resizeToFile } from "@/lib/image-crop";
import { isAnimatedWebp } from "@/lib/site-image";
import { pushToast } from "@/components/ui/toast/toast-store";
import type { ActionResult } from "@/types/form";
import type { VideoSignInput, VideoSignResult } from "@/types/media";
import { UploadBar, type UploadState } from "./UploadBar";

export type DirectSignAction = (kind: DirectKind, input: VideoSignInput) => Promise<VideoSignResult>;
export type DirectDiscardAction = (kind: DirectKind, path: string) => Promise<ActionResult>;

type Props = {
  id: string;
  // The hidden field that carries the storage path to the server (add_image, add_media, add_avatar).
  name: string;
  kind: DirectKind;
  // Photo and avatar open the crop window with this preset. Card media is only made smaller, never cropped.
  crop?: CropKind;
  accept: string;
  sign: DirectSignAction;
  // The Discard button deletes the uploaded file from storage with this.
  discard?: DirectDiscardAction;
  // Card media only: false when the page already has its limit of GIFs.
  allowGif?: boolean;
};

type Prepared = { file: File } | { error: string } | null;
type Note = { tone: "info" | "error"; text: string } | null;

const MB = 1024 * 1024;
const card = mediaConfig.cardMedia;

// A picture that uploads to storage as soon as it is picked. The form only carries its storage path,
// so Save is quick and a failed Save keeps the file (a second try needs no new upload).
export function DirectImageInput({ id, name, kind, crop, accept, sign, discard, allowGif = true }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { ask, dialog } = useCrop();
  const [picked, setPicked] = useState<{ path: string; preview: string } | null>(null);
  const [bar, setBar] = useState<UploadState | null>(null);
  const [note, setNote] = useState<Note>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (picked) URL.revokeObjectURL(picked.preview);
    };
  }, [picked]);

  function lockSave(locked: boolean) {
    const form = wrapRef.current?.closest("form");
    form?.querySelectorAll<HTMLButtonElement>('button[type="submit"]').forEach((button) => {
      button.disabled = locked;
    });
  }

  function showError(text: string) {
    setBar({ phase: "error", pct: 100, label: "Upload failed" });
    setNote({ tone: "error", text });
  }

  // Card media: GIFs go as they are; still pictures are only made smaller when they need it.
  async function prepareCardMedia(file: File): Promise<Prepared> {
    if (file.type === "image/gif") {
      if (!allowGif) {
        return {
          error: `A page can have up to ${card.maxAnimatedPerPage} GIFs in its cards. Remove a GIF from another card first.`,
        };
      }
      if (file.size > card.maxGifMb * MB) {
        return { error: `${file.name} is ${(file.size / MB).toFixed(1)} MB. A GIF in a card must be ${card.maxGifMb} MB or smaller.` };
      }
      return { file };
    }
    if (file.size > card.maxSourceMb * MB) {
      return { error: `${file.name} is too large to open. The limit is ${card.maxSourceMb} MB.` };
    }
    if (file.type === "image/webp" && (await isAnimatedWebp(file))) {
      return file.size > card.maxImageMb * MB
        ? { error: `${file.name} is ${(file.size / MB).toFixed(1)} MB. An image in a card must be ${card.maxImageMb} MB or smaller.` }
        : { file };
    }
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const tooBig = Math.max(img.naturalWidth, img.naturalHeight) > card.maxPx;
      if (!tooBig && file.size <= card.maxImageMb * MB) return { file };
      return { file: await resizeToFile(img, card.maxPx, card.quality, file.name) };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function prepare(file: File): Promise<Prepared> {
    if (!accept.split(",").includes(file.type)) {
      return {
        error: `${file.name}: use a ${kind === "cardmedia" && allowGif ? "JPG, PNG, WebP or GIF" : "JPG, PNG or WebP"} file.`,
      };
    }
    if (kind === "cardmedia") return prepareCardMedia(file);
    if (!crop) return { file };

    const preset = cropPresets[crop];
    const chosen = await ask(file, { maxPx: preset.maxPx, quality: cropQuality, type: "jpeg", aspect: preset.aspect });
    if (!chosen) return null;
    if (chosen !== file) return { file: chosen };
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      return { file: await resizeToFile(img, preset.maxPx, cropQuality, file.name) };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    setNote(null);
    setBar({ phase: "prep", pct: null, label: `Preparing ${file.name}` });
    setBusy(true);
    lockSave(true);
    try {
      const prepared = await prepare(file);
      if (prepared === null) {
        setBar(null);
        return;
      }
      if ("error" in prepared) {
        showError(prepared.error);
        return;
      }
      const ready = prepared.file;
      const label = `Uploading ${file.name}, keep this page open`;
      setBar({ phase: "up", pct: null, label });
      const signed = await sign(kind, { name: ready.name, type: ready.type, size: ready.size });
      if ("error" in signed) {
        showError(`${file.name}: ${signed.error}`);
        return;
      }
      const failure = await uploadToSignedPath(mediaConfig.bucket, signed.path, signed.token, ready, (pct) =>
        setBar({ phase: "up", pct, label }),
      );
      if (failure) {
        showError(`${file.name}: upload failed, ${failure}`);
        return;
      }
      setPicked({ path: signed.path, preview: URL.createObjectURL(ready) });
      setBar({ phase: "ok", pct: 100, label: "Uploaded" });
      const smaller =
        ready !== file ? ` Made smaller: ${(file.size / MB).toFixed(1)} MB to ${(ready.size / MB).toFixed(1)} MB.` : "";
      setNote({ tone: "info", text: `Uploaded.${smaller} Press the Save button to use it.` });
    } catch {
      showError("This image could not be read or uploaded. Try again.");
    } finally {
      setBusy(false);
      lockSave(false);
    }
  }

  return (
    <div ref={wrapRef} className="flex flex-col gap-3">
      <Input id={id} type="file" accept={accept} onChange={handleChange} disabled={busy} />
      {dialog}

      {picked && (
        <div className="flex items-center gap-3">
          <div
            className="ink-border size-20 shrink-0 rounded-sm bg-surface bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${picked.preview})` }}
          />
          <button
            type="button"
            onClick={() => {
              const path = picked.path;
              setPicked(null);
              setBar(null);
              setNote(null);
              if (!discard) return;
              void discard(kind, path)
                .then((result) => pushToast(result.ok ? "ok" : "error", result.message))
                .catch(() => pushToast("error", "Could not reach the server. The file will be cleaned up automatically."));
            }}
            className="text-xs underline underline-offset-4"
          >
            Discard (uploaded, not saved)
          </button>
        </div>
      )}
      {picked && <input type="hidden" name={name} value={picked.path} />}

      {bar && <UploadBar state={bar} />}
      {note && (
        <p role="status" className={note.tone === "error" ? "text-xs text-accent" : "font-mono text-xs text-ink-soft"}>
          {note.text}
        </p>
      )}
    </div>
  );
}