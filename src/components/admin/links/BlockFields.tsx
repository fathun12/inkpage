import { PanelBlock } from "@/components/admin/panel/PanelBlock";
import { ChildPanels, type ChildDef } from "@/components/admin/panel/ChildPanels";
import { CardMediaFields } from "@/components/admin/CardMediaFields";
import { PageSelect } from "@/components/admin/PageSelect";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Img } from "@/components/ui/Img";
import { DirectImageInput, type DirectDiscardAction, type DirectSignAction } from "@/components/admin/DirectImageInput";
import { ImageInput } from "@/components/ui/ImageInput";
import { countdownConfig } from "@/config/countdown";
import { mediaConfig } from "@/config/media";
import { siteConfig } from "@/config/site";
import { resolvePage } from "@/config/site-content";
import { readMedia } from "@/lib/card-media";
import { isoToLocalInput } from "@/lib/datetime";
import type { BlockType, BlockView } from "@/types/block";

type Props = {
  type: BlockType;
  block: BlockView | null;
  gifFree: boolean;
  sign: DirectSignAction;
  discard?: DirectDiscardAction;
};

const imageHint = `JPG, PNG or WebP, up to ${mediaConfig.maxMb} MB.`;

function Check({ name, value, label, checked }: { name: string; value?: string; label: string; checked?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} value={value} defaultChecked={checked} className="accent-accent" />
      {label}
    </label>
  );
}

// The inputs of one block, for adding (block = null) and for editing.
// The main panel holds Text, Link and Options. Media (link and project) and Schedule have a panel of their own,
// opened by a pill above Options. The panels stay inside the form, so one Save sends everything.
// Fields that are required stay in the main panel: a required input in a closed panel would make the browser
// refuse the Save without a message.
export function BlockFields({ type, block, gifFree, sign, discard }: Props) {
  const uid = block?.id ?? `new-${type}`;
  const editing = block !== null;
  const hasUrl = type === "link" || type === "project" || type === "embed";
  const hasBody = type === "link" || type === "project" || type === "text" || type === "countdown";
  const hasImage = type === "link" || type === "project";
  const showsPage = type === "link" || type === "project" || type === "header";
  const images = block?.data.images ?? [];
  const socialLines = (block?.data.items ?? []).map((item) => item.url).join("\n");
  const media = hasImage && block ? readMedia(block.data.media) : null;
  // Replacing this card's own GIF is always fine; a new GIF needs a free slot on the page.
  const allowGif = media?.kind === "gif" || gifFree;

  const items: ChildDef[] = [];

  if (hasImage) {
    items.push({
      id: "media",
      label: "Media",
      title: "Media",
      icon: "image",
      count: (block?.image_url ? 1 : 0) + (media ? 1 : 0),
      children: (
        <PanelBlock kind="media">
          <Field
            label={type === "project" ? "Cover image" : "Photo"}
            htmlFor={`${uid}-image`}
            hint={`${block?.image_url ? "Choose a file to replace it. " : "Optional. "}${imageHint}`}
          >
            <DirectImageInput
              id={`${uid}-image`}
              name="add_image"
              kind="photo"
              crop={type === "project" ? "cover" : "photo"}
              accept={mediaConfig.accept}
              sign={sign}
              discard={discard}
            />
          </Field>
          {block?.image_url && <Check name="remove_image" label="Remove the current image" />}
          <CardMediaFields id={`${uid}-media`} media={media} allowGif={allowGif} sign={sign} discard={discard} />
        </PanelBlock>
      ),
    });
  }

  items.push({
    id: "schedule",
    label: "Schedule",
    title: "Schedule",
    icon: "eye",
    count: (block?.publish_at ? 1 : 0) + (block?.expire_at ? 1 : 0),
    children: (
      <PanelBlock kind="options" hint={`Optional. Time in ${siteConfig.timezoneLabel}.`}>
        <Field label="Show from" htmlFor={`${uid}-pub`}>
          <Input
            id={`${uid}-pub`}
            name="publish_at"
            type="datetime-local"
            defaultValue={isoToLocalInput(block?.publish_at ?? null)}
          />
        </Field>
        <Field label="Hide after" htmlFor={`${uid}-exp`}>
          <Input
            id={`${uid}-exp`}
            name="expire_at"
            type="datetime-local"
            defaultValue={isoToLocalInput(block?.expire_at ?? null)}
          />
        </Field>
      </PanelBlock>
    ),
  });

  return (
    <>
      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`${uid}-title`}>
          <Input id={`${uid}-title`} name="title" defaultValue={block?.title ?? ""} required maxLength={80} />
        </Field>
        {hasBody && (
          <Field
            label={type === "text" ? "Text" : "Description"}
            htmlFor={`${uid}-body`}
            hint={
              type === "text"
                ? undefined
                : type === "countdown"
                  ? `Optional. What is coming. Shown under the title on Home. Up to ${countdownConfig.descriptionMax} characters.`
                  : "Optional."
            }
          >
            <Textarea
              id={`${uid}-body`}
              name="body"
              defaultValue={block?.body ?? ""}
              rows={type === "text" ? 4 : type === "countdown" ? 3 : 2}
              maxLength={type === "countdown" ? countdownConfig.descriptionMax : 500}
              required={type === "text"}
            />
          </Field>
        )}
        {type === "countdown" && (
          <Field label="Counts down to" htmlFor={`${uid}-target`} hint={`Time in ${siteConfig.timezoneLabel}.`}>
            <Input
              id={`${uid}-target`}
              name="target"
              type="datetime-local"
              defaultValue={isoToLocalInput(block?.data.target ?? null)}
              required
            />
          </Field>
        )}
      </PanelBlock>

      {(hasUrl || type === "socials") && (
        <PanelBlock kind="link">
          {hasUrl && (
            <Field
              label={type === "embed" ? "YouTube or Spotify link" : type === "project" ? "Project URL" : "URL"}
              htmlFor={`${uid}-url`}
              hint={type === "project" ? "Optional. Makes the card clickable." : undefined}
            >
              <Input
                id={`${uid}-url`}
                name="url"
                type="url"
                placeholder="https://"
                defaultValue={block?.url ?? ""}
                required={type !== "project"}
              />
            </Field>
          )}
          {type === "socials" && (
            <Field
              label="Links"
              htmlFor={`${uid}-links`}
              hint={`One link per line, up to ${mediaConfig.maxSocials}. The logo is picked from the address; unknown sites show their name.`}
            >
              <Textarea
                id={`${uid}-links`}
                name="links"
                defaultValue={socialLines}
                rows={4}
                placeholder={editing ? undefined : "https://instagram.com/yourname\nhttps://github.com/yourname"}
                required
              />
            </Field>
          )}
        </PanelBlock>
      )}

      {type === "gallery" && (
        <PanelBlock kind="media">
          {images.length > 0 && (
            <ul className="grid grid-cols-3 gap-2">
              {images.map((src) => (
                <li key={src} className="flex flex-col gap-1">
                  <Img src={src} className="ink-border aspect-square w-full rounded-sm object-cover" />
                  <Check name="remove_images" value={src} label="Remove" />
                </li>
              ))}
            </ul>
          )}
          <Field
            label={editing ? "Add images" : "Images"}
            htmlFor={`${uid}-images`}
            hint={
              editing
                ? `${images.length} of ${mediaConfig.maxGallery} used. ${imageHint}`
                : `Up to ${mediaConfig.maxGallery} images. ${imageHint}`
            }
          >
            <ImageInput
              id={`${uid}-images`}
              name="images"
              kind="gallery"
              accept={mediaConfig.accept}
              multiple
              required={!editing}
            />
          </Field>
        </PanelBlock>
      )}

      <ChildPanels label="Add to this block" items={items} />

      {showsPage && (
        <PanelBlock kind="options">
          <PageSelect id={`${uid}-page`} value={block ? resolvePage(block.page) : undefined} />
          {type === "link" && (
            <>
              <input type="hidden" name="me_field" value="1" />
              <Check name="me" label="This is my profile" checked={block?.data.me === true} />
              <p className="text-xs text-ink-soft">Tells search engines this link is your own profile. Visitors see no change.</p>
            </>
          )}
        </PanelBlock>
      )}
    </>
  );
}