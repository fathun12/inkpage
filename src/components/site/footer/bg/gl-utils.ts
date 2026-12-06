// Shared by the WebGL animations. Plain helpers, no React.
// The color reader now lives in lib/gl/colors.ts (it asks the page at most every 250 ms, not every frame);
// this file keeps the old names so the animations that are not moved yet keep working.
import { createColors } from "@/lib/gl/colors";

// Makes a reader that turns a tone ("ink", "accent", "base") or a CSS color into [red, green, blue], each 0 to 1.
export function colorReader(el: Element) {
  return createColors(el).read;
}

// How light a color is, 0 (black) to 1 (white).
export const luma = (rgb: number[]): number => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];