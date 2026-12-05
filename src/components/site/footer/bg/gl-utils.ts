// Shared by the WebGL animations of the footer background. Plain helpers, no React.

// The colors of an animation are not written in its file: they come from the site, so Light and Dark work by themselves.
//   "ink"    = the text color of the footer
//   "accent" = the accent color of the site (--c-accent)
//   "base"   = the color of the footer itself (--fb-color)
// Any other text is read as a normal CSS color, for example "#ffffff".
function toCss(el: Element, tone: string): string {
  const style = getComputedStyle(el);
  if (tone === "ink") return style.color;
  if (tone === "accent") return style.getPropertyValue("--c-accent").trim() || style.color;
  if (tone === "base") return style.getPropertyValue("--fb-color").trim() || "#ffffff";
  return tone;
}

// Makes a reader that turns a tone (or a CSS color) into [red, green, blue], each 0 to 1.
// It asks the page every time, so a change of Light or Dark shows at the next frame.
export function colorReader(el: Element) {
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cache = new Map<string, number[]>();
  return (tone: string, fallback: number[] = [1, 1, 1]): number[] => {
    const css = toCss(el, tone);
    const cached = cache.get(css);
    if (cached) return cached;
    let rgb = fallback;
    if (probe) {
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = "#ffffff";
      probe.fillStyle = css;
      probe.fillRect(0, 0, 1, 1);
      const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
      rgb = [r / 255, g / 255, b / 255];
    }
    cache.set(css, rgb);
    return rgb;
  };
}

// How light a color is, 0 (black) to 1 (white).
export const luma = (rgb: number[]): number => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];