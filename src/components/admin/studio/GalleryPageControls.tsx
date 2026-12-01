"use client";

import {
  galleryLayoutHints,
  galleryLayoutLabels,
  galleryLayouts,
  galleryWidthHints,
  galleryWidthLabels,
  galleryWidths,
  type GalleryPageStyle,
} from "@/config/gallery-page-style";
import { Choice } from "./GithubControls";

type Props = { value: GalleryPageStyle; onChange: (patch: Partial<GalleryPageStyle>) => void };

// The look of the Gallery page. No control has a name: the studio sends the whole draft as one hidden input.
export function GalleryPageControls({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Choice
        label="Width"
        list={galleryWidths}
        labels={galleryWidthLabels}
        value={value.width}
        hint={galleryWidthHints[value.width]}
        onPick={(width) => onChange({ width })}
      />
      <Choice
        label="Layout"
        list={galleryLayouts}
        labels={galleryLayoutLabels}
        value={value.layout}
        hint={galleryLayoutHints[value.layout]}
        onPick={(layout) => onChange({ layout })}
      />
      <p className="text-xs text-ink-soft">
        The title, the text and the photos are written in Pages, Gallery tab.
      </p>
    </div>
  );
}