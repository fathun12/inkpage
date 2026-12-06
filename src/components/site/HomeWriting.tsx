import type { CSSProperties, ReactNode } from "react";
import { Img } from "@/components/ui/Img";
import {
  stackAspect,
  type DesignFont,
  type DesignIntroSize,
  type DesignTitleAlign,
  type DesignTitleSize,
  type StackRatio,
  type WideMode,
  type WritingSize,
  type WritingView,
  type WritingWideView,
} from "@/config/layout";
import { routes } from "@/config/site";
import { storageImage } from "@/lib/image-srcset";
import { readWritingItem } from "@/lib/item-data";
import type { Block } from "@/types/block";
import { CardSlider } from "./CardSlider";
import { DesignHeading } from "./DesignHeading";
import { MediaSlider } from "./MediaSlider";
import { Reveal } from "./Reveal";
import { WritingCard } from "./WritingCard";
import "@/styles/writing-motion.css";

type Entry = { block: Block; item: ReturnType<typeof readWritingItem> };

// The Stack photo is drawn across the whole screen.
const WIDE_SIZES = "100vw";
const LEAD_SIZES = "(min-width: 768px) 58vw, 100vw";

// Wide mode: a box a little wider than Centered, with space left and right (the same box as the Shop page).
const WIDE_BOX = "mx-auto max-w-[max(72rem,74vw)]";
// The side space of the page. In Full width the text keeps it while the photos run to the edges. In Wide the box
// itself carries it, so the layouts inside get no side space of their own.
const EDGE_PAD = "px-5 sm:px-8";

// Cards per row in the Grid layout.
const gridColumns: Record<WritingSize, string> = {
  large: "sm:grid-cols-2",
  medium: "sm:grid-cols-2 lg:grid-cols-3",
  small: "sm:grid-cols-2 lg:grid-cols-4",
};

type Props = {
  items: Block[];
  title: string | null;
  seconds: number;
  // Not used any more: a row with more than one card always slides by itself.
  autoplay?: boolean;
  spacing?: string;
  id?: string;
  // Chosen in Customize (Sections, Writing). Left out = the original: Centered, Slider.
  // Wide and Full width use the same layouts (wideView); Wide keeps them inside a box with space left and right.
  mode?: WideMode;
  view?: WritingView;
  wideView?: WritingWideView;
  size?: WritingSize;
  // Height of the Stack photo in rem. 0 = Auto (16:9, or the Ratio).
  mediaHeight?: number;
  stackRatio?: StackRatio;
  stackCrop?: number;
  intro?: string | null;
  titleAlign?: DesignTitleAlign;
  titleFont?: DesignFont;
  titleSize?: DesignTitleSize;
  introFont?: DesignFont;
  introSize?: DesignIntroSize;
};

const two = (n: number) => String(n).padStart(2, "0");

// The frame of the Stack photo. Default = a fixed height or 16:9. Another ratio sets the shape; crop (0 top to
// 100 bottom) is which part of the photo shows (--crop is read by the photo as object-position).
function stackFrame(height: number, ratio: StackRatio, crop: number): CSSProperties {
  if (ratio === "default") return height > 0 ? { height: `${height}rem` } : { aspectRatio: "16 / 9" };
  const style: Record<string, string> = { aspectRatio: stackAspect[ratio] };
  if (ratio !== "normal") style["--crop"] = `50% ${crop}%`;
  return style as CSSProperties;
}

// One writing is one link (counted by /go, opens a new tab). Without a link it is plain text.
function Linked({ entry, className, children }: { entry: Entry; className: string; children: ReactNode }) {
  return entry.item.url ? (
    <a href={routes.go(entry.block.id)} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <div className={className}>{children}</div>
  );
}

// One writing per row, only type: a big title, a short text, and the source at the right. No photos.
function List({ entries }: { entries: Entry[] }) {
  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <ul className="wr-list border-b border-line">
        {entries.map((e) => (
          <li key={e.block.id} className="border-t border-line">
            <Reveal variant="still">
              <Linked
                entry={e}
                className="wr-in group grid gap-3 py-7 sm:py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)] md:gap-10"
              >
                <span className="block min-w-0">
                  <span className="block font-display text-3xl leading-tight sm:text-4xl">
                    <span className="site-sweep">{e.item.title}</span>
                  </span>
                  {e.item.body && (
                    <span className="mt-3 line-clamp-2 max-w-xl text-ink-soft">{e.item.body}</span>
                  )}
                </span>
                {e.item.source && (
                  <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft md:text-right">
                    {e.item.source}
                  </span>
                )}
              </Linked>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Grid({ entries, size }: { entries: Entry[]; size: WritingSize }) {
  return (
    <ul
      className={`wr-grid ${size === "small" ? "wr-c4" : "wr-c3"} mx-auto grid max-w-6xl gap-x-8 gap-y-14 px-5 sm:px-8 ${gridColumns[size]}`}
    >
      {entries.map((e) => (
        <li key={e.block.id}>
          <Reveal variant="still">
            <div className="wr-in">
              <WritingCard block={e.block} />
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

// One writing per row: ONE photo across the whole screen, then the title and the text. A writing without a photo
// shows its title big on a tinted box (and the title is not repeated under it).
// With "slide" (Stack slide): the same, one writing per screen, sliding by itself.
// "px" is the side space of the text, "bleed" is true when the photos run to the edges of the screen (Full width).
function Stack({
  entries,
  height,
  ratio,
  crop,
  px,
  bleed,
  slide,
}: {
  entries: Entry[];
  height: number;
  ratio: StackRatio;
  crop: number;
  px: string;
  bleed: boolean;
  slide?: { seconds: number };
}) {
  const rows = entries.map((e, i) => {
    const image = e.item.image;
    return (
      <li key={e.block.id} className={slide ? "w-full shrink-0" : undefined}>
        <Linked entry={e} className="group block">
          <Reveal variant="still">
            <div className="relative w-full overflow-hidden bg-surface" style={stackFrame(height, ratio, crop)}>
              {image ? (
                <Img
                  src={image}
                  {...storageImage(image, WIDE_SIZES)}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 size-full object-cover [object-position:var(--crop,50%_50%)]"
                />
              ) : (
                <span className="absolute inset-0 flex items-end bg-highlight px-5 pb-6 font-display text-4xl leading-tight sm:px-8 sm:pb-10 sm:text-6xl">
                  <span className="site-sweep">{e.item.title}</span>
                </span>
              )}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className={`mt-6 grid gap-5 ${px} md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-12`}>
              {image ? (
                <span className="block font-display text-3xl leading-tight sm:text-5xl">
                  <span className="site-sweep">{e.item.title}</span>
                </span>
              ) : (
                <span />
              )}
              <span className="block">
                {e.item.source && (
                  <span className="block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                    {e.item.source}
                  </span>
                )}
                {e.item.body && (
                  <span className="mt-3 block max-w-xl whitespace-pre-line text-ink-soft">{e.item.body}</span>
                )}
              </span>
            </div>
          </Reveal>
        </Linked>
      </li>
    );
  });
  if (slide) {
    return (
      <MediaSlider count={entries.length} seconds={slide.seconds} bleed={bleed}>
        {rows}
      </MediaSlider>
    );
  }
  return <ul className="flex flex-col gap-16 sm:gap-28">{rows}</ul>;
}

// One row of cards that runs to the edges of the screen (or of the box in Wide) and slides by itself.
// "bleed" = Full width: the first card keeps the side space of the page. In Wide the box carries it.
function Filmstrip({ entries, seconds, bleed }: { entries: Entry[]; seconds: number; bleed: boolean }) {
  return (
    <MediaSlider count={entries.length} seconds={seconds} inset={bleed}>
      {entries.map((e, i) => (
        <li key={e.block.id} className="w-[82%] shrink-0 sm:w-[46%] lg:w-[31%]">
          <Reveal variant="still">
            <div className="wr-in" style={{ "--i": Math.min(i, 4) } as CSSProperties}>
              <WritingCard block={e.block} />
            </div>
          </Reveal>
        </li>
      ))}
    </MediaSlider>
  );
}

// The newest writing big (photo on one side, huge title on the other), then the others as a numbered list.
// It shows the newest six. A writing without a photo shows its title big on a tinted box.
function Lead({ entries, px }: { entries: Entry[]; px: string }) {
  const [first, ...others] = entries;
  if (!first) return null;
  const rest = others.slice(0, 5);
  const image = first.item.image;
  return (
    <div className={px}>
      <Reveal variant="still">
        <Linked entry={first} className="wr-in group grid gap-6 md:grid-cols-12 md:items-end md:gap-10">
          <span className="relative block aspect-4/3 w-full overflow-hidden bg-highlight md:col-span-7">
            {image ? (
              <Img
                src={image}
                {...storageImage(image, LEAD_SIZES)}
                loading="eager"
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <span className="absolute inset-0 flex items-end p-5 font-display text-4xl leading-tight sm:p-8 sm:text-6xl">
                <span className="site-sweep">{first.item.title}</span>
              </span>
            )}
          </span>
          <span className="block md:col-span-5">
            {first.item.source && (
              <span className="block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                {first.item.source}
              </span>
            )}
            {image && (
              <span className="mt-3 block font-display text-4xl leading-[1.05] sm:text-5xl">
                <span className="site-sweep">{first.item.title}</span>
              </span>
            )}
            {first.item.body && (
              <span className="mt-4 line-clamp-6 block max-w-md whitespace-pre-line text-ink-soft">
                {first.item.body}
              </span>
            )}
            {first.item.url && (
              <span className="mt-6 block font-mono text-xs uppercase tracking-widest">Read &rarr;</span>
            )}
          </span>
        </Linked>
      </Reveal>
      {rest.length > 0 && (
        <ul className="wr-list mt-12 border-b border-line">
          {rest.map((e, i) => (
            <li key={e.block.id} className="border-t border-line">
              <Reveal variant="still">
                <Linked
                  entry={e}
                  className="wr-in group grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 gap-y-1 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-8"
                >
                  <span className="pt-2 font-mono text-[11px] tracking-widest text-ink-soft">{two(i + 2)}</span>
                  <span className="block min-w-0">
                    <span className="block font-display text-2xl leading-tight sm:text-4xl">
                      <span className="site-sweep">{e.item.title}</span>
                    </span>
                    {e.item.body && (
                      <span className="mt-2 line-clamp-2 max-w-xl text-sm text-ink-soft">{e.item.body}</span>
                    )}
                  </span>
                  {e.item.source && (
                    <span className="col-start-2 pt-1 font-mono text-[11px] uppercase tracking-widest text-ink-soft sm:col-auto sm:pt-2 sm:text-right">
                      {e.item.source}
                    </span>
                  )}
                </Linked>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// The Writing section of Home. Centered + Slider = the original (CardSlider, nothing changes).
// The other layouts draw the title with DesignHeading, like Showcase.
export function HomeWriting({
  items,
  title,
  seconds,
  spacing = "site-py",
  id = "selected",
  mode = "centered",
  view = "slider",
  wideView = "stack",
  size = "large",
  mediaHeight = 0,
  stackRatio = "default",
  stackCrop = 50,
  intro = null,
  titleAlign = "center",
  titleFont = "default",
  titleSize = "auto",
  introFont = "default",
  introSize = "auto",
}: Props) {
  if (items.length === 0) return null;
  // bleed = Full width (edge to edge), inBox = Wide (inside a box with space left and right).
  // Wide and Full width both use the wide layouts.
  const bleed = mode === "full";
  const inBox = mode === "wide";
  const wide = mode !== "centered";
  const px = bleed ? EDGE_PAD : "";
  const label = title ?? "Writing";
  const headingEl = (
    <DesignHeading
      title={label}
      href={null}
      intro={intro}
      align={titleAlign}
      font={titleFont}
      size={titleSize}
      introFont={introFont}
      introSize={introSize}
      box={inBox ? WIDE_BOX : undefined}
    />
  );
  // In Wide even the Left edge, Right edge and Full places line up with the box, not with the screen.
  const heading = inBox ? <div className={WIDE_BOX}>{headingEl}</div> : headingEl;

  if (!wide && view === "slider") {
    const custom = titleAlign !== "center" || titleFont !== "default" || titleSize !== "auto" || Boolean(intro);
    return (
      <CardSlider
        items={items}
        title={title}
        seconds={seconds}
        spacing={spacing}
        id={id}
        heading={custom ? heading : undefined}
      />
    );
  }

  const entries: Entry[] = items.map((block) => ({ block, item: readWritingItem(block) }));

  const content = wide ? (
    wideView === "lead" ? (
      <Lead entries={entries} px={px} />
    ) : wideView === "filmstrip" ? (
      <Filmstrip entries={entries} seconds={seconds} bleed={bleed} />
    ) : wideView === "stackslide" ? (
      <Stack
        entries={entries}
        height={mediaHeight}
        ratio={stackRatio}
        crop={stackCrop}
        px={px}
        bleed={bleed}
        slide={{ seconds }}
      />
    ) : (
      <Stack entries={entries} height={mediaHeight} ratio={stackRatio} crop={stackCrop} px={px} bleed={bleed} />
    )
  ) : view === "list" ? (
    <List entries={entries} />
  ) : (
    <Grid entries={entries} size={size} />
  );

  return (
    <section id={id} aria-label={label} className={spacing}>
      {heading}
      {inBox ? <div className={`${WIDE_BOX} ${EDGE_PAD}`}>{content}</div> : content}
    </section>
  );
}