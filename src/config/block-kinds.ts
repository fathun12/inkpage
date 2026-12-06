import type { BlockType } from "@/types/block";

export type BlockKind = { type: BlockType; label: string; hint: string };

// The kinds of block that can be added on the Links screen.
export const blockKinds: BlockKind[] = [
  { type: "link", label: "Link", hint: "A button with an optional photo." },
  { type: "project", label: "Project card", hint: "A large cover image with text." },
  { type: "embed", label: "Embed", hint: "YouTube or Spotify player." },
  { type: "gallery", label: "Gallery", hint: "A grid of photos." },
  { type: "socials", label: "Social links", hint: "A row of small buttons." },
  { type: "countdown", label: "Countdown", hint: "Counts down to a date." },
  { type: "header", label: "Header", hint: "A section title." },
  { type: "text", label: "Text", hint: "A short note." },
];

export function resolveBlockKind(raw: string | null | undefined): BlockKind | null {
  return blockKinds.find((k) => k.type === raw) ?? null;
}

export function kindLabel(type: BlockType): string {
  return blockKinds.find((k) => k.type === type)?.label ?? type;
}