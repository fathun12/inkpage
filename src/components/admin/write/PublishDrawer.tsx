"use client";

import "@/styles/admin-rows.css";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { editScreen, hrefWith, removeEditId } from "@/components/admin/panel/edit-list";
import { HoldToDelete } from "@/components/admin/panel/HoldToDelete";
import { closePanel } from "@/components/admin/panel/panel-open";
import { Movable } from "@/components/admin/panel/Movable";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Img } from "@/components/ui/Img";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { pushToast } from "@/components/ui/toast/toast-store";
import { articleImages, articleLimits } from "@/config/article";
import { mediaConfig } from "@/config/media";
import { siteConfig } from "@/config/site";
import { slugify } from "@/lib/article-doc";
import { prepareCover } from "@/lib/article-image";
import { uploadToSignedPath } from "@/lib/direct-upload";
import type { ArticleStatus, SignArticleImageAction } from "@/types/article";
import type { ActionResult, ResultAction } from "@/types/form";
import type { SeriesOption } from "@/types/series";

// What the editor had when the drawer opened. It travels inside the form, so Publish saves the latest text too.
export type DrawerSnapshot = { title: string; subtitle: string; content: string };

type Props = {
  snapshot: DrawerSnapshot;
  status: ArticleStatus;
  slug: string | null;
  cover: string | null;
  tags: string[];
  seriesId: string | null;
  seriesPosition: number | null;
  seriesOptions: SeriesOption[];
  signImage: SignArticleImageAction;
  username: string;
  viewHref: string | null;
  publish: ResultAction;
  unpublish: ResultAction;
  remove: ResultAction;
  // Where the list of articles is (after Delete).
  backHref: string;
  // true = a child panel of the workspace (Write list). false = the full screen drawer of the full page editor.
  inline?: boolean;
  // Names the article, so two open articles never share their publish panel.
  scope?: string;
  // The server did a publish (or update) or an unpublish. The editor reads the page again.
  onDone: (kind: "publish" | "unpublish") => void;
  onClose: () => void;
};

type Doing = "publish" | "unpublish" | "delete";

export function PublishDrawer({
  snapshot,
  status,
  slug,
  cover: startCover,
  tags,
  seriesId,
  seriesPosition,
  seriesOptions,
  signImage,
  username,
  viewHref,
  publish,
  unpublish,
  remove,
  backHref,
  inline = false,
  scope,
  onDone,
  onClose,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const published = status === "published";
  const [doing, setDoing] = useState<Doing | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  // Runs one action by code. The result is a toast, and a failure is also written in the drawer. Nothing redirects.
  async function run(kind: Doing, action: ResultAction, data: FormData, after: () => void) {
    if (doing) return;
    setDoing(kind);
    setProblem(null);
    let result: ActionResult;
    try {
      result = await action(data);
    } catch {
      result = { ok: false, message: "Could not reach the server. Check your connection and try again." };
    }
    pushToast(result.ok ? "ok" : "error", result.message);
    if (result.ok) after();
    else setProblem(result.message);
    setDoing(null);
  }

  function onPublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run("publish", publish, new FormData(event.currentTarget), () => onDone("publish"));
  }

  function onUnpublish() {
    void run("unpublish", unpublish, new FormData(), () => onDone("unpublish"));
  }

  function onDelete() {
    void run("delete", remove, new FormData(), () => {
      if (!scope) {
        router.replace(backHref);
        return;
      }
      // Only this article's panel closes. The other open panels stay.
      closePanel(editScreen(pathname, params.get("tab")), scope);
      router.replace(
        hrefWith(pathname, params, (next) => removeEditId(next, scope)),
        { scroll: false },
      );
    });
  }
  const [cover, setCover] = useState<string | null>(startCover);
  const [coverStatus, setCoverStatus] = useState<{ text: string; error: boolean } | null>(null);

  // Cuts the picture to 2:1 in the browser and uploads it straight to Storage. Publish or Update saves the address.
  async function onCover(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setCoverStatus({ text: "Preparing cover...", error: false });
    const prepared = await prepareCover(file);
    if ("error" in prepared) {
      setCoverStatus({ text: prepared.error, error: true });
      return;
    }
    let sign: Awaited<ReturnType<SignArticleImageAction>>;
    try {
      sign = await signImage({ kind: "cover", type: prepared.file.type, size: prepared.file.size });
    } catch {
      sign = { error: "Could not reach the server. Check your connection." };
    }
    if ("error" in sign) {
      setCoverStatus({ text: sign.error, error: true });
      return;
    }
    const failure = await uploadToSignedPath(mediaConfig.bucket, sign.path, sign.token, prepared.file);
    if (failure) {
      setCoverStatus({ text: `Upload failed: ${failure}`, error: true });
      return;
    }
    setCover(sign.url);
    setCoverStatus({ text: "Cover ready. Press Publish or Update to keep it.", error: false });
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const body = (
    <>
      <p className="font-display text-xl leading-snug">{snapshot.title || "Untitled"}</p>

      <form onSubmit={onPublish} className="flex flex-col gap-6">
        <input type="hidden" name="title" value={snapshot.title} />
        <input type="hidden" name="subtitle" value={snapshot.subtitle} />
        <input type="hidden" name="content" value={snapshot.content} />

        <Field label="Address" htmlFor="article-slug" hint="Letters, numbers and hyphens. Leave it as is to use the title.">
          <div className="flex items-center gap-2">
            <span className="shrink-0 font-mono text-sm text-ink-soft">/{username}/writing/</span>
            <Input id="article-slug" name="slug" defaultValue={slug ?? slugify(snapshot.title)} maxLength={80} />
          </div>
        </Field>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-ink-soft">Cover picture</span>
          <input type="hidden" name="cover_url" value={cover ?? ""} />
          {cover ? (
            <Img src={cover} className="ink-border aspect-2/1 w-full rounded-sm bg-surface object-cover" />
          ) : (
            <div className="ink-border flex aspect-2/1 w-full items-center justify-center rounded-sm bg-surface text-sm text-ink-soft">
              No cover
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4">
            <label className="cursor-pointer text-sm underline underline-offset-4">
              {cover ? "Replace" : "Add a cover"}
              <input type="file" accept={articleImages.accept} onChange={onCover} className="sr-only" />
            </label>
            {cover && (
              <button type="button" onClick={() => setCover(null)} className="text-sm underline underline-offset-4">
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-ink-soft">Cut to 2:1 from the middle of the picture. Saved with Publish or Update.</p>
          {coverStatus && (
            <p role="status" className={coverStatus.error ? "text-xs text-accent" : "font-mono text-xs text-ink-soft"}>
              {coverStatus.text}
            </p>
          )}
        </div>

        <Field
          label="Tags"
          htmlFor="article-tags"
          hint={`Separate with commas, up to ${articleLimits.tags}. Saved in lowercase.`}
        >
          <Input id="article-tags" name="tags" defaultValue={tags.join(", ")} placeholder="philosophy, essay" />
        </Field>

        <Field
          label="Series"
          htmlFor="article-series"
          hint={
            seriesOptions.length === 0
              ? "No series yet. Make one under Write, Manage series."
              : "Optional. Articles of one series are shown together, in part order."
          }
        >
          <select
            id="article-series"
            name="series_id"
            defaultValue={seriesId ?? ""}
            className="ink-border w-full rounded-sm bg-bg px-3 py-2 text-sm"
          >
            <option value="">Not in a series</option>
            {seriesOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.title}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Part number" htmlFor="article-part" hint="Only with a series. Empty = at the end of the series.">
          <Input
            id="article-part"
            name="series_position"
            type="number"
            min={1}
            max={articleLimits.seriesPart}
            defaultValue={seriesPosition ?? ""}
          />
        </Field>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-ink-soft">When</legend>
          {published && (
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" name="mode" value="keep" defaultChecked className="accent-accent" />
              Keep the publish date
            </label>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="mode" value="now" defaultChecked={!published} className="accent-accent" />
            {published ? "Set the date to now" : "Now"}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="radio" name="mode" value="schedule" className="accent-accent" />
            Schedule
          </label>
          <Input type="datetime-local" name="when" aria-label="Schedule date and time" />
          <p className="text-xs text-ink-soft">Used only with Schedule. Time zone: {siteConfig.timezoneLabel}.</p>
        </fieldset>

        <div>
          <SubmitButton
            variant="accent"
            busy={doing === "publish"}
            disabled={doing !== null}
            pendingLabel={published ? "Updating..." : "Publishing..."}
          >
            {published ? "Update" : "Publish"}
          </SubmitButton>
        </div>
      </form>

      {problem && (
        <p role="alert" className="text-sm text-accent">
          {problem}
        </p>
      )}

      {viewHref && (
        <a href={viewHref} target="_blank" rel="noopener noreferrer" className="font-mono text-sm underline underline-offset-4">
          View the article
        </a>
      )}

      {published && (
        <div>
          <Button onClick={onUnpublish} disabled={doing !== null}>
            {doing === "unpublish" ? "Working..." : "Unpublish (back to draft)"}
          </Button>
        </div>
      )}

      <div className="ink-border mt-auto flex flex-col gap-3 rounded-md p-4">
        <p className="text-sm font-medium">Delete this article</p>
        <p className="text-sm text-ink-soft">
          This removes the article for good. It cannot be undone. Press and hold the button.
        </p>
        <HoldToDelete label="Hold to delete" busy={doing === "delete"} onHold={onDelete} />
      </div>
    </>
  );

  const heading = published ? "Article settings" : "Publish article";

  if (inline) {
    return (
      <Movable panelId={scope ? `write-publish-${scope}` : "write-publish"} className="pn rs-pop">
        <header className="pn-head" data-drag="">
          <div className="pn-head-l">
            <h4 className="pn-title">{heading}</h4>
          </div>
          <div className="pn-head-r">
            <button type="button" className="pn-x" aria-label="Close panel" onClick={onClose}>
              <AdminIcon name="close" />
            </button>
          </div>
        </header>
        <div className="pn-body">{body}</div>
      </Movable>
    );
  }

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Publish settings">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-ink/30" />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col gap-6 overflow-y-auto border-l border-line bg-bg p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold">{heading}</h2>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        {body}
      </aside>
    </div>
  );
}