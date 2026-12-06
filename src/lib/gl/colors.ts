// Colors for the WebGL layers. The colors of an animation are not written in its file: they come from the site,
// so Light and Dark work by themselves.
//   "ink"    = the text color of the layer
//   "accent" = the accent color of the site (--c-accent)
//   "base"   = the color of the layer itself (--fb-color)
// Any other text is read as a normal CSS color, for example "#ffffff".
// The page is asked at most every REFRESH_MS (not every frame), and at once after refresh().

export type Rgb = number[];
export type Colors = {
  read: (tone: string, fallback?: Rgb) => Rgb;
  // Forget what was read: the next read asks the page again (settings changed).
  refresh: () => void;
};

const REFRESH_MS = 250;

let probe: CanvasRenderingContext2D | null | undefined;
const parsed = new Map<string, Rgb>();

function rgbOf(css: string, fallback: Rgb): Rgb {
  const hit = parsed.get(css);
  if (hit) return hit;
  if (probe === undefined) probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!probe) return fallback;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#ffffff";
  probe.fillStyle = css;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  const rgb = [r / 255, g / 255, b / 255];
  parsed.set(css, rgb);
  return rgb;
}

function toneCss(el: Element, tone: string): string {
  const style = getComputedStyle(el);
  if (tone === "ink") return style.color;
  if (tone === "accent") return style.getPropertyValue("--c-accent").trim() || style.color;
  return style.getPropertyValue("--fb-color").trim() || "#ffffff";
}

export function createColors(el: Element): Colors {
  const seen = new Map<string, { css: string; at: number }>();
  const read = (tone: string, fallback: Rgb = [1, 1, 1]): Rgb => {
    if (tone !== "ink" && tone !== "accent" && tone !== "base") return rgbOf(tone, fallback);
    const now = performance.now();
    const hit = seen.get(tone);
    if (hit && now - hit.at < REFRESH_MS) return rgbOf(hit.css, fallback);
    const css = toneCss(el, tone);
    seen.set(tone, { css, at: now });
    return rgbOf(css, fallback);
  };
  return { read, refresh: () => seen.clear() };
}