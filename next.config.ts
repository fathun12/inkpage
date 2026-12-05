import type { NextConfig } from "next";

const sections = "projects|writing|articles|series|biblia|gallery|shop|about|order|terms|privacy|refund";

// Supabase address (from the same env variable the app already uses), so Vercel may resize its public images.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

// Both Supabase projects the site has used. Pictures saved in either one may be resized. The addresses are public
// (they are inside every picture link). Site pictures live in the "media" bucket, article covers in "covers".
const supabaseHosts = Array.from(
  new Set(
    [supabaseHost, "obiyniqeiwcjyqgfpglv.supabase.co", "odmmrknkcgrkhggfbolz.supabase.co"].filter(
      (host): host is string => Boolean(host),
    ),
  ),
);

// Cloudflare R2 public address (media.mfniam.com), so Vercel may resize those images too.
const r2Host = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL).hostname : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...supabaseHosts.flatMap((hostname) => [
        { protocol: "https" as const, hostname, pathname: "/storage/v1/object/public/media/**" },
        { protocol: "https" as const, hostname, pathname: "/storage/v1/object/public/covers/**" },
      ]),
      ...(r2Host ? [{ protocol: "https" as const, hostname: r2Host, pathname: "/**" }] : []),
    ],
    // Only quality 70, 80 and 90 are allowed (70 is used only by the full size Home hero copy).
    // Files have random names and never change, so keep copies for a year.
    qualities: [70, 80, 90],
    minimumCacheTTL: 31536000,
  },
  experimental: {
    // Gallery uploads: up to 6 images of 2 MB each travel in one request.
    serverActions: { bodySizeLimit: "14mb" },
    // The stylesheet (about 17 KiB) travels inside the page, so the browser does not wait for a second download
    // before it paints. Production builds only. To undo, delete this line.
    inlineCss: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // On the main domain the owner's name is not shown: /zdtzer0/projects becomes /projects.
  async redirects() {
    return [
      {
        source: "/zdtzer0",
        has: [{ type: "host", value: "mfniam.com" }],
        destination: "/",
        permanent: false,
      },
      {
        source: `/zdtzer0/:section(${sections})/:rest*`,
        has: [{ type: "host", value: "mfniam.com" }],
        destination: "/:section/:rest*",
        permanent: false,
      },
    ];
  },
  // The page behind the clean address. The address bar keeps showing mfniam.com.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "mfniam.com" }],
          destination: "/zdtzer0",
        },
        {
          source: `/:section(${sections})/:rest*`,
          has: [{ type: "host", value: "mfniam.com" }],
          destination: "/zdtzer0/:section/:rest*",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;