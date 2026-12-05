// Lighter copies of a picture on Supabase Storage, made by Vercel (/_next/image).
// `sizes` is the width the picture is DRAWN at; the browser picks the smallest copy that is still sharp.
// Supabase Storage, and Cloudflare R2 (media.mfniam.com, where new uploads go since 28 Nov 2026).
const stillOnStorage =
  /^(https:\/\/media\.mfniam\.com\/|.*\/storage\/v1\/object\/public\/(media|covers)\/).+\.(webp|jpe?g|png)$/i;

// Every width is in the default list of Next.js (imageSizes and deviceSizes), otherwise the address answers 400.
// Quality 80 is allowed in next.config.ts. A copy is never larger than the file itself.
const widths = [256, 384, 640, 828, 1200, 1920];

export function storageImage(src: string, sizes: string): { srcSet?: string; sizes?: string } {
  if (!stillOnStorage.test(src)) return {};
  const url = encodeURIComponent(src);
  const srcSet = widths.map((w) => `/_next/image?url=${url}&w=${w}&q=90 ${w}w`).join(", ");
  return { srcSet, sizes };
}