import type { CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { storageImage } from "@/lib/image-srcset";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { projectLayout, ratioAspect } from "@/config/item-data";
import { routes } from "@/config/site";
import { pickHomeMedia, readProjectItem, type ProjectFile } from "@/lib/item-data";
import type { Block } from "@/types/block";
import { Credit } from "./Credit";
import { Downloads, TextLinks } from "./Downloads";
import { MediaSlider } from "./MediaSlider";
import { Reveal } from "./Reveal";

type Props = {
  block: Block;
  mode: "home" | "page";
  first?: boolean;
  index?: number;
  total?: number;
  // Only the Projects page uses it: how the row of extra media slides.
  slide?: { seconds: number; autoplay: boolean };
  // Only Home uses these two. stacked = the Grid layout: one photo on top, text below.
  // mediaHeight = height of each photo in rem (0 = the shape of each photo).
  stacked?: boolean;
  mediaHeight?: number;
};

// One media: the frame follows the Ratio of the file. No border, no shadow, sharp corners.
export function ItemMedia({
  file,
  eager,
  height,
  index = 0,
  inFrame = false,
}: {
  file: ProjectFile;
  eager: boolean;
  height?: number;
  // Position among the media shown together: each one starts 120 ms after the one before it.
  index?: number;
  // The parent box (position: relative, with its own size) gives the frame: the media fills that box.
  inFrame?: boolean;
}) {
  // A photo zooms a little on hover. A video or a GIF does not zoom: a soft light layer shows instead.
  const zooms = file.kind !== "video" && !/\.gif(?:[?#]|$)/i.test(file.url);
  const fill = zooms
    ? "absolute inset-0 size-full object-cover [object-position:var(--crop,50%_50%)] transition-[scale] duration-500 ease-out group-hover/media:scale-105 motion-reduce:transition-none motion-reduce:group-hover/media:scale-100"
    : "absolute inset-0 size-full object-cover [object-position:var(--crop,50%_50%)]";
  const base: CSSProperties = inFrame
    ? {}
    : height
      ? { height: `${height}rem` }
      : { aspectRatio: ratioAspect[file.ratio] };
  const frame = { ...base, "--pop-delay": `${index * 120}ms` } as CSSProperties;
  return (
    <div
      className={`site-media-pop group/media overflow-hidden bg-surface ${inFrame ? "absolute inset-0" : "relative w-full"}`}
      style={frame}
    >
      {file.kind === "video" ? (
        <LazyVideo src={file.url} eager={eager} buffer className={fill} />
      ) : (
        <Img src={file.url} {...storageImage(file.url, "100vw")} loading={eager ? "eager" : "lazy"} className={fill} />
      )}
      {!zooms && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[rgb(255_255_255/0.16)] opacity-0 transition-opacity duration-500 ease-out group-hover/media:opacity-100 motion-reduce:transition-none"
        />
      )}
      <Credit text={file.credit} />
    </div>
  );
}

// A project: at most two media on the left (the same two as on Home), text on the right. On a phone the media is on top.
// Two portrait media sit side by side; anything else is stacked (B under A).
// The text column is as tall as the media: the accent line is level with the top of the media, the Download buttons
// follow the text, and the text links sit at the bottom, level with the bottom of the media.
// Home shows only the two media. The Projects page also shows the rest as a sliding row under the project.
export function ProjectCard({
  block,
  mode,
  first = false,
  total = 1,
  slide = { seconds: 5, autoplay: true },
  stacked = false,
  mediaHeight = 0,
}: Props) {
  const item = readProjectItem(block);
  const { a, b } = pickHomeMedia(item.files);
  // Grid shows one photo per project. List and the slider show the two photos of Home.
  const shown = (stacked ? [a] : [a, b]).filter((f): f is ProjectFile => f !== null);
  const rest = mode === "page" ? item.files.filter((f) => !shown.includes(f)) : [];
  const side = shown.length === 2 && shown.every((f) => f.ratio === "portrait");
  const hasMedia = shown.length > 0;

  const title = (
    <h3 className="site-proj-title font-display text-3xl font-medium leading-tight sm:text-5xl">
      <span className="site-sweep">{item.title}</span>
    </h3>
  );

  return (
    <div className="flex flex-col gap-10">
      <div
        className={
          hasMedia
            ? stacked
              ? "grid gap-6"
              : `site-proj-grid grid gap-8 ${projectLayout.grid}`
            : "grid"
        }
      >
        {hasMedia && (
          <Reveal variant="still" className={side ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
            {shown.map((file, i) => (
              <ItemMedia
                key={file.url}
                file={file}
                eager={mode === "page" && first && i === 0}
                height={mediaHeight}
                index={i}
              />
            ))}
          </Reveal>
        )}
        <Reveal delay={100} className="flex flex-col justify-between gap-8 self-stretch">
          <div>
            {total > 1 && <span aria-hidden className="site-tick mb-5 block h-px w-6 bg-accent" />}
            {item.url ? (
              <a href={routes.go(block.id)} className="block">
                {title}
              </a>
            ) : (
              title
            )}
            {item.body && <p className="mt-5 max-w-xl whitespace-pre-line text-ink-soft">{item.body}</p>}
            <Downloads links={item.downloads} className="mt-7" />
          </div>
          <TextLinks links={item.links} className="mt-2" />
        </Reveal>
      </div>
      {rest.length > 0 && (
        <Reveal variant="still">
          <MediaSlider count={rest.length} seconds={slide.seconds} autoplay={slide.autoplay}>
            {rest.map((file) => (
              <li
                key={file.url}
                className="shrink-0 snap-start"
                style={{ width: `calc(var(--slide-h) * ${ratioAspect[file.ratio]})` }}
              >
                <ItemMedia file={file} eager={false} />
              </li>
            ))}
          </MediaSlider>
        </Reveal>
      )}
    </div>
  );
}