import type { CSSProperties } from "react";
import { Img } from "@/components/ui/Img";
import { rowArriveClass, stackAspect, type DesignWideView, type RowArrive, type StackRatio } from "@/config/layout";
import "@/styles/row-motion.css";
import type { DesignProject } from "@/types/designs";
import { MediaSlider } from "./MediaSlider";
import { Reveal } from "./Reveal";

const kindLabel = { house: "House", furniture: "Furniture" } as const;
const link = { target: "_blank", rel: "noopener noreferrer" } as const;
const shade: CSSProperties = { background: "linear-gradient(to top, rgb(0 0 0 / 0.62), transparent)" };

// Height of a photo frame: a fixed height in rem, or (0 = Auto) the shape that suits the layout.
function frame(height: number, aspect: string): CSSProperties {
  return height > 0 ? { height: `${height}rem` } : { aspectRatio: aspect };
}

// The frame of the Stack photo. Default = as before. Another ratio sets the shape; crop (0 top to 100 bottom)
// is which part of the photo shows. --crop is read by the cover (object-position).
function stackFrame(height: number, ratio: StackRatio, crop: number): CSSProperties {
  if (ratio === "default") return frame(height, "16 / 9");
  const style: Record<string, string> = { aspectRatio: stackAspect[ratio] };
  if (ratio !== "normal") style["--crop"] = `50% ${crop}%`;
  return style as CSSProperties;
}

// The big photo of a project. It fills its frame; a project without a cover shows its title instead.
function Cover({ project }: { project: DesignProject }) {
  if (!project.cover) {
    return (
      <span className="absolute inset-0 flex items-end bg-surface p-4 font-display text-2xl leading-tight">
        {project.title}
      </span>
    );
  }
  return (
    <Img
      src={project.cover}
      alt={`Cover of ${project.title}`}
      className="absolute inset-0 size-full object-cover [object-position:var(--crop,50%_50%)] transition-[scale] duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  );
}

// Kind and title over the bottom of a photo. hover = only on hover on a wide screen (always on a phone).
function Overlay({ project, hover }: { project: DesignProject; hover: boolean }) {
  return (
    <span
      className={`absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 transition-opacity duration-(--dur-base) sm:p-5 ${
        hover
          ? "bg-bg text-ink md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
          : "text-white"
      }`}
      style={hover ? undefined : shade}
    >
      <span
        className={`font-mono text-[10px] uppercase tracking-widest ${hover ? "text-ink-soft" : "opacity-80"}`}
      >
        {kindLabel[project.kind]}
      </span>
      <span className="font-display text-xl leading-tight sm:text-2xl">{project.title}</span>
    </span>
  );
}

// Kind, title and tagline under a photo. inset = the side space of the page (the photos themselves touch the edges).
function Caption({ project, inset }: { project: DesignProject; inset: boolean }) {
  return (
    <span className={`block pt-3 ${inset ? "px-5 sm:px-8" : ""}`}>
      <span className="block font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {kindLabel[project.kind]}
      </span>
      <span className="mt-1 block font-display text-xl leading-tight underline-offset-4 group-hover:underline sm:text-2xl">
        {project.title}
      </span>
      {project.tagline && (
        <span className="mt-1 block max-w-md line-clamp-2 text-sm text-ink-soft">{project.tagline}</span>
      )}
    </span>
  );
}

type Shape = { projects: DesignProject[]; height: number };

// One project per row: a photo across the whole screen, a tight row of documentation photos, then the title.
function Stack({
  projects,
  height,
  slide,
  ratio,
  crop,
}: Shape & { slide?: { seconds: number; autoplay: boolean }; ratio: StackRatio; crop: number }) {
  // With slide (Stack slide): the same project, one per screen, sliding by itself.
  const items = projects.map((p) => (
        <li key={p.slug} className={slide ? "w-full shrink-0 snap-start" : undefined}>
          <Reveal variant="still">
            <a href={p.href} {...link} className="group block">
              <span
                className="site-media-pop relative block overflow-hidden bg-surface"
                style={stackFrame(height, ratio, crop)}
              >
                <Cover project={p} />
              </span>
              <span className="mt-4 flex flex-col gap-1 px-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-8">
                <span className="block">
                  <span className="mr-3 font-mono text-[10px] uppercase tracking-widest text-ink-soft">
                    {kindLabel[p.kind]}
                  </span>
                  <span className="font-display text-2xl leading-tight underline-offset-4 group-hover:underline sm:text-4xl">
                    {p.title}
                  </span>
                </span>
                {p.tagline && (
                  <span className="block max-w-md line-clamp-2 text-sm text-ink-soft sm:text-right">{p.tagline}</span>
                )}
              </span>
            </a>
          </Reveal>
        </li>
  ));
  if (slide) {
    return (
      <MediaSlider count={projects.length} seconds={slide.seconds} autoplay={slide.autoplay} bleed>
        {items}
      </MediaSlider>
    );
  }
  return <ul className="flex flex-col gap-14 sm:gap-24">{items}</ul>;
}

// Two columns edge to edge with tall photos. A last project that stands alone spans both columns.
function Split({ projects, height }: Shape) {
  const last = projects.length - 1;
  return (
    <ul className="grid gap-y-10 sm:grid-cols-2 sm:gap-y-14">
      {projects.map((p, i) => {
        const lone = projects.length % 2 === 1 && i === last;
        return (
          <li key={p.slug} className={lone ? "sm:col-span-2" : undefined}>
            <Reveal variant="still">
              <a href={p.href} {...link} className="group block">
                <span
                  className="site-media-pop relative block overflow-hidden bg-surface"
                  style={frame(height, lone ? "16 / 9" : "4 / 5")}
                >
                  <Cover project={p} />
                </span>
                <Caption project={p} inset />
              </a>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

const sheetColumns: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3",
  6: "grid-cols-2 sm:grid-cols-3",
};

// Square photos that touch each other, like a contact sheet. The title shows on hover (always on a phone).
function Sheet({ projects, height, arrive }: Shape & { arrive: RowArrive }) {
  return (
    <ul className={`grid gap-px ${sheetColumns[Math.min(Math.max(projects.length, 1), 6)]}`}>
      {projects.map((p, i) => (
        <li key={p.slug} className="min-w-0">
          <Reveal variant="still" delay={Math.min(i, 5) * 80}>
            <a
              href={p.href}
              {...link}
              className={`group relative block overflow-hidden bg-surface ${rowArriveClass[arrive]}`}
              style={frame(height, "1 / 1")}
            >
              <Cover project={p} />
              <Overlay project={p} hover />
            </a>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

// How many of the 12 columns each tile takes on a wide screen. Every row adds up to 12.
const mosaicSpans: Record<number, string[]> = {
  1: ["lg:col-span-12"],
  2: ["lg:col-span-7", "lg:col-span-5"],
  3: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-12"],
  4: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7"],
  5: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
  6: ["lg:col-span-7", "lg:col-span-5", "lg:col-span-5", "lg:col-span-7", "lg:col-span-6", "lg:col-span-6"],
};

// Photos of different sizes in one tight grid. One column on a phone.
function Mosaic({ projects, height }: Shape) {
  const spans = mosaicSpans[Math.min(Math.max(projects.length, 1), 6)];
  const tile = { "--tile-h": `${height > 0 ? height : 28}rem` } as CSSProperties;
  return (
    <ul className="grid grid-cols-1 gap-px lg:grid-cols-12" style={tile}>
      {projects.map((p, i) => (
        <li key={p.slug} className={`min-w-0 ${spans[i] ?? "lg:col-span-6"}`}>
          <Reveal variant="still">
            <a
              href={p.href}
              {...link}
              className="group site-media-pop relative block aspect-[4/3] overflow-hidden bg-surface lg:aspect-auto lg:h-[var(--tile-h)]"
            >
              <Cover project={p} />
              <Overlay project={p} hover={false} />
            </a>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

// One row of tall photos that slides sideways, with arrows. It slides by itself.
function Filmstrip({
  projects,
  height,
  slide,
}: Shape & { slide: { seconds: number; autoplay: boolean } }) {
  return (
    <MediaSlider count={projects.length} seconds={slide.seconds} autoplay={slide.autoplay} inset>
      {projects.map((p) => (
        <li key={p.slug} className="w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]">
          <Reveal variant="still">
            <a href={p.href} {...link} className="group block">
              <span
                className="site-media-pop relative block overflow-hidden bg-surface"
                style={frame(height, "3 / 4")}
              >
                <Cover project={p} />
              </span>
              <Caption project={p} inset={false} />
            </a>
          </Reveal>
        </li>
      ))}
    </MediaSlider>
  );
}

// The Full width forms of the design section (edge to edge, no side space). Chosen in Customize.
export function DesignWide({
  view,
  projects,
  height,
  slide,
  ratio = "default",
  crop = 50,
  arrive = "rise",
}: {
  view: DesignWideView;
  projects: DesignProject[];
  height: number;
  slide: { seconds: number; autoplay: boolean };
  ratio?: StackRatio;
  crop?: number;
  arrive?: RowArrive;
}) {
  if (projects.length === 0) return null;
  if (view === "split") return <Split projects={projects} height={height} />;
  if (view === "sheet") return <Sheet projects={projects} height={height} arrive={arrive} />;
  if (view === "mosaic") return <Mosaic projects={projects} height={height} />;
  if (view === "filmstrip") return <Filmstrip projects={projects} height={height} slide={slide} />;
  if (view === "stackslide") {
    return <Stack projects={projects} height={height} slide={slide} ratio={ratio} crop={crop} />;
  }
  return <Stack projects={projects} height={height} ratio={ratio} crop={crop} />;
}