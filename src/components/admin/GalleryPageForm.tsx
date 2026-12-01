import { Field, Input, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { mediaConfig } from "@/config/media";
import { siteLimits, type SiteSettings } from "@/config/site-content";
import type { FormAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import { SiteMediaInput } from "./SiteMediaInput";

type Props = { action: FormAction; sign: VideoSignAction; site: SiteSettings };

// The texts and the photos of the Gallery page. Width and layout are set in Customize, page Gallery.
export function GalleryPageForm({ action, sign, site }: Props) {
  const gallery = site.galleryPage;
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="tab" value="gallery" />

      <div className="ink-border flex flex-col gap-5 rounded-md bg-surface p-4">
        <Field label="Title" htmlFor="gallery_title" hint="Optional. Default: Gallery. Also the name in the menu.">
          <Input id="gallery_title" name="gallery_title" defaultValue={gallery.title ?? ""} maxLength={siteLimits.title} />
        </Field>
        <Field label="Text under the title" htmlFor="gallery_intro" hint="Optional. Up to 400 characters.">
          <Textarea id="gallery_intro" name="gallery_intro" defaultValue={gallery.intro ?? ""} rows={3} maxLength={siteLimits.intro} />
        </Field>
        <Field
          label={`Photos (up to ${siteLimits.galleryPhotos})`}
          htmlFor="site-gallerypage"
          hint={`Pick many files at once. They show in the order they were uploaded (file names in A to Z order go first). Photos are never cropped: each keeps its own shape, and is made smaller to ${mediaConfig.siteMedia.maxPx} px on the long side. JPG, PNG, WebP, GIF, MP4 or WebM, up to ${mediaConfig.siteMedia.maxMb} MB each. A file uploads as soon as you pick it, then press Save. The menu item Gallery shows only when there is at least one photo.`}
        >
          <SiteMediaInput
            slot="gallerypage"
            current={gallery.photos}
            max={siteLimits.galleryPhotos}
            sign={sign}
            credits={site.credits}
            noCredit
          />
        </Field>
      </div>

      <div>
        <SubmitButton variant="accent">Save Gallery</SubmitButton>
      </div>
    </form>
  );
}