// Settings of the Gallery page (/gallery): how wide it is and how the photos are laid out.
// Plain data: no database and no React here. Saved in profiles.site_style.galleryPage (no migration).

export const galleryWidths = ["centered", "wide", "full"] as const;
export type GalleryWidth = (typeof galleryWidths)[number];

export const galleryWidthLabels: Record<GalleryWidth, string> = {
  centered: "Centered",
  wide: "Wide",
  full: "Full width",
};

export const galleryWidthHints: Record<GalleryWidth, string> = {
  centered: "Inside the page margins, like the other pages.",
  wide: "Wider than Centered, with a small margin left and right.",
  full: "Edge to edge, touching both sides of the screen.",
};

export const galleryLayouts = ["editorial", "pairs", "stack", "wall"] as const;
export type GalleryLayout = (typeof galleryLayouts)[number];

export const galleryLayoutLabels: Record<GalleryLayout, string> = {
  editorial: "Editorial",
  pairs: "Pairs",
  stack: "Stack",
  wall: "Wall",
};

export const galleryLayoutHints: Record<GalleryLayout, string> = {
  editorial: "Big and small photos side by side, shifted up and down. Photos are never cropped.",
  pairs: "Two photos side by side, the wider one alternates left and right.",
  stack: "One photo per row, alternating left and right.",
  wall: "A tight wall of photos in 2 to 4 columns.",
};

export type GalleryPageStyle = { width: GalleryWidth; layout: GalleryLayout };

export const galleryPageDefaults: GalleryPageStyle = { width: "wide", layout: "editorial" };

function pick<T extends string>(value: unknown, list: readonly T[], fallback: T): T {
  return (list as readonly string[]).includes(value as string) ? (value as T) : fallback;
}

// Reads the saved settings and never throws. Anything unknown becomes the default.
export function readGalleryPage(raw: unknown): GalleryPageStyle {
  const r = typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  return {
    width: pick(r.width, galleryWidths, galleryPageDefaults.width),
    layout: pick(r.layout, galleryLayouts, galleryPageDefaults.layout),
  };
}