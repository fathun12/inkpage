import Link from "next/link";
import { Img } from "@/components/ui/Img";
import { routes } from "@/config/site";
import { storageImage } from "@/lib/image-srcset";
import type { SeriesCardData } from "@/lib/series-view";
import { Reveal } from "./Reveal";

type Props = { cards: SeriesCardData[]; username: string };

const SIZES = "(min-width: 1024px) 20rem, (min-width: 640px) 45vw, calc(100vw - 3.5rem)";

// A series card is a framed card (rounded frame, rounded picture inside, text under it) with two more sheets
// behind it, tilted a little differently and peeking out ABOVE the card, so the front picture is never covered.
// Three layers: front (.ss-front), middle (.ss-mid) and back (.ss-back).
// The hover areas (.ss-hit-*) never move: they are copies of the three layers in their resting place, so a layer that
// lifts does not lose the pointer and flicker.
// Tune here:
//   --m-y0, --b-y0 and --m-r0, --b-r0 = how far the middle and back sheets rise and how they tilt at rest
//   --lift-f, --lift-m, --lift-b = how far the layer under the pointer rises
//   --open-m, --open-b, --fan = how far the sheets rise and tilt apart when the FRONT card is hovered
//   --push = how far the other layers are nudged away
// Written without the characters that React escapes in style text (no quotes, no ampersand, no greater-than sign).
const css = `
.ss {
  --m-y0: -0.8rem; --m-r0: -2deg;
  --b-y0: -1.6rem; --b-r0: 1.5deg;
  --lift-f: 0.4rem; --lift-m: 1.5rem; --lift-b: 1.7rem; --push: 0.2rem;
  --open-m: 0.9rem; --open-b: 1.5rem; --fan: 1.2deg;
  --ss-shadow: 0 1px 2px color-mix(in srgb, var(--c-ink) 8%, transparent), 0 6px 14px -6px color-mix(in srgb, var(--c-ink) 18%, transparent);
  --ss-shadow-up: 0 2px 4px color-mix(in srgb, var(--c-ink) 8%, transparent), 0 20px 32px -14px color-mix(in srgb, var(--c-ink) 30%, transparent);
}
.ss-stage { position: relative; display: block; }
.ss-sheet, .ss-front { box-sizing: border-box; padding: 0.5rem; border: 1px solid var(--c-line); border-radius: 1rem; background: var(--c-bg); }
.ss-sheet { position: absolute; inset: 0; overflow: hidden; transform-origin: 50% 100%; box-shadow: var(--ss-shadow); }
.ss-front { position: relative; display: block; box-shadow: var(--sh-f, var(--ss-shadow)); }
.ss-front, .ss-mid, .ss-back { will-change: transform; transition: transform var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out); }
.ss-front { transform: translate(0px, var(--fy, 0px)); }
.ss-mid { transform: translate(0px, var(--my, var(--m-y0))) rotate(var(--mr, var(--m-r0))); }
.ss-back { transform: translate(0px, var(--by, var(--b-y0))) rotate(var(--br, var(--b-r0))); }
.ss-hit { position: absolute; inset: 0; z-index: 20; transform-origin: 50% 100%; }
.ss-hit-b { z-index: 20; transform: translate(0px, var(--b-y0)) rotate(var(--b-r0)); }
.ss-hit-m { z-index: 21; transform: translate(0px, var(--m-y0)) rotate(var(--m-r0)); }
.ss-hit-f { z-index: 22; }
.ss:focus-visible { --fy: calc(var(--lift-f) * -1); --my: calc(var(--m-y0) - var(--open-m)); --by: calc(var(--b-y0) - var(--open-b)); --mr: calc(var(--m-r0) - var(--fan)); --br: calc(var(--b-r0) + var(--fan)); --sh-f: var(--ss-shadow-up); }
@media (hover: hover) {
  .ss:has(.ss-hit-f:hover) { --fy: calc(var(--lift-f) * -1); --my: calc(var(--m-y0) - var(--open-m)); --by: calc(var(--b-y0) - var(--open-b)); --mr: calc(var(--m-r0) - var(--fan)); --br: calc(var(--b-r0) + var(--fan)); --sh-f: var(--ss-shadow-up); }
  .ss:has(.ss-hit-m:hover) { --fy: var(--push); --my: calc(var(--m-y0) - var(--lift-m)); --mr: calc(var(--m-r0) / 2); --by: calc(var(--b-y0) + var(--push)); }
  .ss:has(.ss-hit-b:hover) { --fy: var(--push); --my: calc(var(--m-y0) + var(--push)); --by: calc(var(--b-y0) - var(--lift-b)); --br: calc(var(--b-r0) / 2); }
}
@media (prefers-reduced-motion: reduce) { .ss-front, .ss-mid, .ss-back { transition: none; } }
[data-motion=off] .ss-front, [data-motion=off] .ss-mid, [data-motion=off] .ss-back { transition: none; }
`;

function SheetImage({ src }: { src: string | undefined }) {
  if (!src) return null;
  return (
    <Img src={src} {...storageImage(src, SIZES)} className="block aspect-2/1 w-full rounded-xl bg-surface object-cover" />
  );
}

// Series cards drawn as a small messy stack of framed cards. The two sheets behind the front card carry the covers of
// other parts of the series (at most three pictures in all). On hover the stack fans open upwards, or the sheet under
// the pointer is lifted out of the stack.
export function SeriesStack({ cards, username }: Props) {
  if (cards.length === 0) return null;
  return (
    <section aria-label="Series" className="mx-auto max-w-5xl px-5 pt-4 pb-6 sm:px-8">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h2 className="font-mono text-[11px] font-normal uppercase tracking-widest text-ink-soft">Series</h2>
      <ul className="mt-7 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ series, parts, covers }, index) => (
          <li key={series.id}>
            <Reveal delay={Math.min(index, 6) * 60}>
              <Link href={routes.seriesPage(username, series.slug)} className="ss relative block pt-8">
                <span className="ss-stage">
                  <span aria-hidden className="ss-sheet ss-back">
                    <SheetImage src={covers[2]} />
                  </span>
                  <span aria-hidden className="ss-sheet ss-mid">
                    <SheetImage src={covers[1]} />
                  </span>
                  <span className="ss-front">
                    {covers[0] && (
                      <Img
                        src={covers[0]}
                        {...storageImage(covers[0], SIZES)}
                        className="block aspect-2/1 w-full rounded-xl bg-surface object-cover"
                      />
                    )}
                    <span className="block px-2 pt-3 pb-2">
                      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-soft">
                        Series · {parts.length} {parts.length === 1 ? "part" : "parts"}
                      </span>
                      <span className="mt-1 block font-display text-2xl leading-tight">{series.title}</span>
                      {series.description && (
                        <span className="mt-2 line-clamp-2 text-sm text-ink-soft">{series.description}</span>
                      )}
                    </span>
                  </span>
                  <span aria-hidden className="ss-hit ss-hit-b" />
                  <span aria-hidden className="ss-hit ss-hit-m" />
                  <span aria-hidden className="ss-hit ss-hit-f" />
                </span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}