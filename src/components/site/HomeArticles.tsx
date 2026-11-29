import type { CSSProperties } from "react";
import Link from "next/link";
import { Img } from "@/components/ui/Img";
import {
  stackAspect,
  type ArticleLeadMotion,
  type ArticleLeadRoll,
  type ArticlePairTop,
  type ArticleLeadStep,
  type ArticleView,
  type ArticleWideView,
  type DesignFont,
  type DesignIntroSize,
  type DesignMode,
  type DesignTitleAlign,
  type DesignTitleSize,
  type StackRatio,
  type WritingSize,
} from "@/config/layout";
import { routes } from "@/config/site";
import { formatArticleDate } from "@/lib/article-doc";
import { storageImage } from "@/lib/image-srcset";
import type { ArticleSummary } from "@/types/article";
import { ArticleList } from "./ArticleList";
import { DesignHeading } from "./DesignHeading";
import { LeadRoll } from "./LeadRoll";
import { LeadRows } from "./LeadRows";
import { MediaSlider } from "./MediaSlider";
import { PairSlides } from "./PairSlides";
import { Reveal } from "./Reveal";
import "@/styles/lead-motion.css";

type Entry = ArticleSummary & { slug: string };

// Cards per row in the Grid layout.
const gridColumns: Record<WritingSize, string> = {
  large: "sm:grid-cols-2",
  medium: "sm:grid-cols-2 lg:grid-cols-3",
  small: "sm:grid-cols-2 lg:grid-cols-4",
};

const GRID_SIZES = "(min-width: 1024px) 24rem, (min-width: 640px) 45vw, calc(100vw - 2.5rem)";
const WIDE_SIZES = "100vw";
const LEAD_SIZES = "(min-width: 768px) 50vw, 100vw";
const PAIR_BIG_SIZES = "60vw";
const PAIR_SMALL_SIZES = "42vw";

type Props = {
  articles: ArticleSummary[];
  username: string;
  title: string;
  // The card slider sits right above, so this section sits close to it (one section to the eye).
  joined?: boolean;
  // Chosen in Customize (Sections, Articles). Left out = the original: Centered, List.
  mode?: DesignMode;
  view?: ArticleView;
  wideView?: ArticleWideView;
  size?: WritingSize;
  // Height of the Stack photo in rem. 0 = Auto (16:9, or the Ratio).
  mediaHeight?: number;
  stackRatio?: StackRatio;
  stackCrop?: number;
  // The list under the big article (Lead): rows shown at once, how it changes, and the space around each row (rem).
  leadRows?: number;
  leadStep?: ArticleLeadStep;
  leadMotion?: ArticleLeadMotion;
  leadTop?: number;
  leadBottom?: number;
  // Roll on scroll: the Lead rolls away when most of it has left the screen and arrives again when it is back.
  leadRoll?: ArticleLeadRoll;
  // Pair: show the newest article big above the two covers. How the covers change uses leadStep and leadMotion.
  pairTop?: ArticlePairTop;
  // Seconds between slides (Stack slide, Lead list).
  seconds?: number;
  intro?: string | null;
  titleAlign?: DesignTitleAlign;
  titleFont?: DesignFont;
  titleSize?: DesignTitleSize;
  introFont?: DesignFont;
  introSize?: DesignIntroSize;
};

function metaOf(article: Entry): string {
  return [formatArticleDate(article.published_at), `${article.reading_minutes} min read`]
    .filter(Boolean)
    .join(" \u00b7 ");
}

const two = (n: number) => String(n).padStart(2, "0");

// The frame of the Stack photo. Default = a fixed height or 16:9. Another ratio sets the shape; crop (0 top to
// 100 bottom) is which part of the photo shows (--crop is read by the photo as object-position).
function stackFrame(height: number, ratio: StackRatio, crop: number): CSSProperties {
  if (ratio === "default") return height > 0 ? { height: `${height}rem` } : { aspectRatio: "16 / 9" };
  const style: Record<string, string> = { aspectRatio: stackAspect[ratio] };
  if (ratio !== "normal") style["--crop"] = `50% ${crop}%`;
  return style as CSSProperties;
}

// Only type: a number, the big title, and the date at the right. Like the contents page of a book.
// One row of the index. "vars" = the space above and below comes from the Customize settings (the Lead list).
function indexRow(
  article: Entry,
  i: number,
  username: string,
  start: number,
  vars: boolean,
  reveal: boolean,
  chain = false,
  at = i,
) {
  const lead = article.subtitle ?? article.excerpt;
  const link = (
    <Link
      href={routes.article(username, article.slug)}
      className={`group grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 gap-y-1 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-x-6 ${
        vars ? "pt-(--row-top) pb-(--row-bot)" : "py-6 sm:py-8"
      }`}
    >
      <span className="pt-2 font-mono text-[11px] tracking-widest text-ink-soft">{two(start + i)}</span>
      <span className="block min-w-0">
        <span className="block font-display text-2xl leading-tight sm:text-4xl">
          <span className="site-sweep-thin">{article.title}</span>
        </span>
        {lead && <span className="mt-2 line-clamp-2 block max-w-xl text-sm text-ink-soft">{lead}</span>}
      </span>
      <span className="col-start-2 pt-1 font-mono text-[11px] uppercase tracking-widest text-ink-soft sm:col-auto sm:pt-2 sm:text-right">
        {metaOf(article)}
      </span>
    </Link>
  );
  return (
    <li
      key={article.id}
      className={chain ? "lm-row border-t border-transparent" : "border-t border-line"}
      style={chain ? ({ "--i": String(at) } as CSSProperties) : undefined}
    >
      {reveal ? <Reveal delay={Math.min(i, 6) * 60}>{link}</Reveal> : link}
    </li>
  );
}

function IndexRows({ entries, username, start = 1 }: { entries: Entry[]; username: string; start?: number }) {
  return (
    <ul className="border-b border-line">
      {entries.map((article, i) => indexRow(article, i, username, start, false, true))}
    </ul>
  );
}

// Cards side by side: cover on top, title and text below. An article without a cover gets a tinted box.
function GridCards({ entries, username, size }: { entries: Entry[]; username: string; size: WritingSize }) {
  return (
    <ul className={`mx-auto grid max-w-5xl gap-x-8 gap-y-12 px-5 sm:px-8 ${gridColumns[size]}`}>
      {entries.map((article, i) => {
        const cover = article.cover_url;
        const lead = article.subtitle ?? article.excerpt;
        return (
          <li key={article.id}>
            <Reveal delay={Math.min(i, 4) * 80}>
              <Link href={routes.article(username, article.slug)} className="group block hover:opacity-80">
                {cover ? (
                  <Img
                    src={cover}
                    {...storageImage(cover, GRID_SIZES)}
                    className="aspect-16/10 w-full bg-surface object-cover"
                  />
                ) : (
                  <span className="flex aspect-16/10 w-full items-end bg-surface p-4 font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                    {metaOf(article)}
                  </span>
                )}
                {cover && (
                  <span className="mt-4 block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                    {metaOf(article)}
                  </span>
                )}
                <span className={`${cover ? "mt-1" : "mt-4"} block font-display text-2xl leading-tight`}>
                  {article.title}
                </span>
                {lead && <span className="mt-2 line-clamp-3 block text-sm text-ink-soft">{lead}</span>}
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

// One article per row: ONE cover across the whole screen, then the title at the left and the date and text at the
// right. An article without a cover shows its title big on a tinted box (and the title is not repeated under it).
// With "slide" (Stack slide): the same, one article per screen, sliding by itself.
function Stack({
  entries,
  username,
  height,
  ratio,
  crop,
  slide,
}: {
  entries: Entry[];
  username: string;
  height: number;
  ratio: StackRatio;
  crop: number;
  slide?: { seconds: number };
}) {
  const rows = entries.map((article, i) => {
    const cover = article.cover_url;
    const lead = article.subtitle ?? article.excerpt;
    return (
      <li key={article.id} className={slide ? "w-full shrink-0" : undefined}>
        <Link href={routes.article(username, article.slug)} className="group block">
          <Reveal variant="still">
            <div className="relative w-full overflow-hidden bg-surface" style={stackFrame(height, ratio, crop)}>
              {cover ? (
                <Img
                  src={cover}
                  {...storageImage(cover, WIDE_SIZES)}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 size-full object-cover object-(--crop,50%_50%)"
                />
              ) : (
                <span className="absolute inset-0 flex items-end px-5 pb-6 font-display text-4xl leading-tight sm:px-8 sm:pb-10 sm:text-6xl">
                  {article.title}
                </span>
              )}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-6 grid gap-5 px-5 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-12">
              {cover ? (
                <span className="block font-display text-3xl leading-tight sm:text-5xl">
                  <span className="site-sweep-thin">{article.title}</span>
                </span>
              ) : (
                <span />
              )}
              <span className="block">
                <span className="block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                  {metaOf(article)}
                </span>
                {lead && <span className="mt-3 block max-w-xl text-ink-soft">{lead}</span>}
              </span>
            </div>
          </Reveal>
        </Link>
      </li>
    );
  });
  if (slide) {
    return (
      <MediaSlider count={entries.length} seconds={slide.seconds} bleed>
        {rows}
      </MediaSlider>
    );
  }
  return <ul className="flex flex-col gap-16 sm:gap-28">{rows}</ul>;
}

// Like the front page of a magazine: the newest article big, its cover touching the left edge of the screen, and
// the others as a numbered list below it.
type LeadSettings = {
  rows: number;
  step: ArticleLeadStep;
  motion: ArticleLeadMotion;
  seconds: number;
  top: number;
  bottom: number;
  roll: ArticleLeadRoll;
};

function Lead({ entries, username, settings }: { entries: Entry[]; username: string; settings: LeadSettings }) {
  const [first, ...rest] = entries;
  if (!first) return null;
  // Each row arrives by itself, one after the other (styles/lead-motion.css). When the list changes by itself,
  // every window counts its rows from the first one, so any window arrives from the top row down.
  const items = rest.map((article, i) => indexRow(article, i, username, 2, true, false, true, i % settings.rows));
  const vars = {
    "--row-top": `calc(var(--row-base) + ${settings.top}rem)`,
    "--row-bot": `calc(var(--row-base) + ${settings.bottom}rem)`,
    "--n": String(Math.min(settings.rows, rest.length)),
  } as CSSProperties;
  const cover = first.cover_url;
  const lead = first.subtitle ?? first.excerpt;
  return (
    <Reveal variant="still">
      <LeadRoll enabled={settings.roll === "on"} />
      <Link href={routes.article(username, first.slug)} className="group grid md:grid-cols-2 md:items-stretch">
        <span className="lm-cover relative z-10 block aspect-4/3 w-full bg-surface md:aspect-auto md:min-h-120">
          {cover && (
            <Img
              src={cover}
              {...storageImage(cover, LEAD_SIZES)}
              loading="eager"
              className="absolute inset-0 size-full object-cover"
            />
          )}
        </span>
        <span className="flex flex-col justify-end px-5 py-8 sm:px-8 md:py-12">
          <span
            className="lm-fade font-mono text-[11px] uppercase tracking-widest text-ink-soft"
            style={{ "--k": "0" } as CSSProperties}
          >
            {metaOf(first)}
          </span>
          <span className="lm-title mt-3 block font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
            <span className="site-sweep-thin">{first.title}</span>
          </span>
          {lead && (
            <span className="lm-fade mt-4 block max-w-md text-ink-soft" style={{ "--k": "1" } as CSSProperties}>
              {lead}
            </span>
          )}
          <span
            className="lm-fade mt-6 font-mono text-xs uppercase tracking-widest"
            style={{ "--k": "2" } as CSSProperties}
          >
            Read &rarr;
          </span>
        </span>
      </Link>
      {rest.length > 0 && (
        <div
          className="lm-list mt-10 px-5 [--row-base:1.5rem] sm:px-8 sm:[--row-base:2rem]"
          style={vars}
        >
          <LeadRows
            items={items}
            rows={settings.rows}
            step={settings.step}
            motion={settings.motion}
            seconds={settings.seconds}
          />
        </div>
      )}
    </Reveal>
  );
}

// One article as a card in the Pair layout: the cover, then the date, the title and the text. The big slot (left) has a
// wide cover and the small slot (right) a tall one. An article without a cover gets a tinted box with its title.
function PairCard({
  article,
  username,
  big,
  eager,
}: {
  article: Entry;
  username: string;
  big: boolean;
  eager: boolean;
}) {
  const cover = article.cover_url;
  const lead = article.subtitle ?? article.excerpt;
  const shape = big ? "aspect-4/3" : "aspect-4/5";
  return (
    <Link href={routes.article(username, article.slug)} className="group block">
      {cover ? (
        <Img
          src={cover}
          {...storageImage(cover, big ? PAIR_BIG_SIZES : PAIR_SMALL_SIZES)}
          loading={eager ? "eager" : "lazy"}
          className={`${shape} w-full bg-highlight object-cover`}
        />
      ) : (
        <span
          className={`${shape} flex w-full items-end bg-highlight p-4 font-display text-2xl leading-tight sm:p-6 sm:text-4xl`}
        >
          {article.title}
        </span>
      )}
      <span className={`block ${big ? "pl-5 pr-4 sm:pl-8" : "pl-4 pr-5 sm:pr-8"}`}>
        <span className="mt-4 block font-mono text-[11px] uppercase tracking-widest text-ink-soft">
          {metaOf(article)}
        </span>
        {cover && (
          <span className="mt-1 block font-display text-xl leading-tight sm:text-3xl">
            <span className="site-sweep-thin">{article.title}</span>
          </span>
        )}
        {lead && <span className="mt-2 line-clamp-2 block max-w-md text-sm text-ink-soft">{lead}</span>}
      </span>
    </Link>
  );
}

// Asymmetric: the newest article big on top (optional, same photo shape as Stack), then two covers of different size
// running to the edges of the screen. With more than two articles the covers change by themselves (PairSlides).
function Pair({
  entries,
  username,
  top,
  height,
  ratio,
  crop,
  step,
  motion,
  seconds,
}: {
  entries: Entry[];
  username: string;
  top: boolean;
  height: number;
  ratio: StackRatio;
  crop: number;
  step: ArticleLeadStep;
  motion: ArticleLeadMotion;
  seconds: number;
}) {
  const [first, ...rest] = entries;
  const bigOne = top ? first : undefined;
  const pairs = top ? rest : entries;
  const left = pairs.map((article, i) => (
    <PairCard key={article.id} article={article} username={username} big eager={i < 2} />
  ));
  const right = pairs.map((article, i) => (
    <PairCard key={article.id} article={article} username={username} big={false} eager={i < 2} />
  ));
  return (
    <div>
      {bigOne && <Stack entries={[bigOne]} username={username} height={height} ratio={ratio} crop={crop} />}
      {pairs.length > 0 && (
        <Reveal className={bigOne ? "mt-12 sm:mt-20" : undefined}>
          <PairSlides left={left} right={right} step={step} motion={motion} seconds={seconds} />
        </Reveal>
      )}
    </div>
  );
}

// The newest articles written inside the site, with a link to all of them (the Articles page).
// Centered + List = the original. The other layouts draw the title with DesignHeading, like Showcase.
export function HomeArticles({
  articles,
  username,
  title,
  joined = false,
  mode = "centered",
  view = "list",
  wideView = "stack",
  size = "medium",
  mediaHeight = 0,
  stackRatio = "default",
  stackCrop = 50,
  seconds = 6,
  leadRows = 5,
  leadStep = "page",
  leadMotion = "slide",
  leadTop = 0,
  leadBottom = 0,
  leadRoll = "off",
  pairTop = "on",
  intro = null,
  titleAlign = "center",
  titleFont = "default",
  titleSize = "auto",
  introFont = "default",
  introSize = "auto",
}: Props) {
  const wide = mode === "full";
  const original = !wide && view === "list";
  const all = articles.filter((article): article is Entry => Boolean(article.slug));
  const shown = all.slice(0, original ? 3 : 6);
  if (shown.length === 0) return null;

  const custom = titleAlign !== "center" || titleFont !== "default" || titleSize !== "auto" || Boolean(intro);
  const top = joined ? undefined : "site-pt";

  // The original: the small label at the left and the link at the right, then the list.
  if (original && !custom) {
    return (
      <section id="articles" aria-label={title} className={top}>
        <div className="mx-auto flex max-w-5xl items-baseline justify-between gap-4 px-5 pb-4 sm:px-8">
          <Reveal>
            <h2 className="font-mono text-xs uppercase tracking-widest opacity-70">{title}</h2>
          </Reveal>
          <Link
            href={routes.section(username, "articles")}
            className="font-mono text-xs uppercase tracking-widest hover:opacity-70"
          >
            More articles &rarr;
          </Link>
        </div>
        <ArticleList articles={shown} username={username} covers />
      </section>
    );
  }

  const heading = (
    <DesignHeading
      title={title}
      href={null}
      intro={intro}
      align={titleAlign}
      font={titleFont}
      size={titleSize}
      introFont={introFont}
      introSize={introSize}
    />
  );
  const more = (
    <div className={`-mt-4 px-5 pb-6 text-right sm:px-8 ${wide ? "" : "mx-auto max-w-5xl"}`}>
      <Link
        href={routes.section(username, "articles")}
        className="font-mono text-xs uppercase tracking-widest hover:opacity-70"
      >
        More articles &rarr;
      </Link>
    </div>
  );

  if (original) {
    return (
      <section id="articles" aria-label={title} className={top}>
        {heading}
        {more}
        <ArticleList articles={shown} username={username} covers />
      </section>
    );
  }

  return (
    <section id="articles" aria-label={title} className={`${top ? `${top} ` : ""}site-pb-m`}>
      {heading}
      {more}
      {wide && wideView === "lead" && (
        <Lead
          entries={shown}
          username={username}
          settings={{
            rows: leadRows,
            step: leadStep,
            motion: leadMotion,
            seconds,
            top: leadTop,
            bottom: leadBottom,
            roll: leadRoll,
          }}
        />
      )}
      {wide && wideView === "pair" && (
        <Pair
          entries={shown}
          username={username}
          top={pairTop === "on"}
          height={mediaHeight}
          ratio={stackRatio}
          crop={stackCrop}
          step={leadStep}
          motion={leadMotion}
          seconds={seconds}
        />
      )}
      {wide && wideView === "stackslide" && (
        <Stack
          entries={shown}
          username={username}
          height={mediaHeight}
          ratio={stackRatio}
          crop={stackCrop}
          slide={{ seconds }}
        />
      )}
      {wide && wideView === "stack" && (
        <Stack entries={shown} username={username} height={mediaHeight} ratio={stackRatio} crop={stackCrop} />
      )}
      {!wide && view === "index" && (
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <IndexRows entries={shown} username={username} />
        </div>
      )}
      {!wide && view === "grid" && <GridCards entries={shown} username={username} size={size} />}
    </section>
  );
}