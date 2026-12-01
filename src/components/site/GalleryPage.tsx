import { Img } from "@/components/ui/Img";
import type { GalleryLayout, GalleryWidth } from "@/config/gallery-page-style";
import { mediaKind } from "@/lib/site-view";
import { PageIntro } from "./PageIntro";
import { Reveal } from "./Reveal";

type Props = {
  title: string;
  intro: string | null;
  photos: string[];
  width: GalleryWidth;
  layout: GalleryLayout;
};

// The room around the photos. Full width touches both sides of the screen.
const box: Record<GalleryWidth, string> = {
  centered: "mx-auto max-w-5xl px-5 sm:px-8",
  wide: "mx-auto max-w-[max(72rem,74vw)] px-5 sm:px-8",
  full: "px-0",
};

// Editorial: six places that repeat. A photo takes some of the 12 columns, and every second one sits lower.
const editorial = [
  "md:col-span-7 md:col-start-1",
  "md:col-span-4 md:col-start-9 md:mt-28",
  "md:col-span-5 md:col-start-2",
  "md:col-span-5 md:col-start-8 md:mt-16",
  "md:col-span-4 md:col-start-1",
  "md:col-span-7 md:col-start-6 md:mt-24",
];

// Pairs: two photos per row, the wide one switches sides every row. A last photo alone sits in the middle.
function pairsClass(i: number, total: number): string {
  if (i === total - 1 && total % 2 === 1) return "md:col-span-8 md:col-start-3";
  const first = i % 2 === 0;
  const bigFirst = Math.floor(i / 2) % 2 === 0;
  return first === bigFirst ? "md:col-span-7" : "md:col-span-5";
}

function Photo({ src, first }: { src: string; first: boolean }) {
  if (mediaKind(src) === "video") {
    return <video src={src} muted loop playsInline autoPlay preload="metadata" className="block h-auto w-full" />;
  }
  return <Img src={src} loading={first ? "eager" : "lazy"} className="block h-auto w-full" />;
}

// The Gallery page: the title, then the photos in the chosen layout. Photos are never cropped.
export function GalleryPage({ title, intro, photos, width, layout }: Props) {
  const wrap = `${box[width]} pb-24 sm:pb-32`;
  const wait = (i: number) => Math.min(i % 4, 3) * 80;

  return (
    <>
      <PageIntro title={title} intro={intro} />
      {photos.length === 0 ? (
        <p className="mx-auto max-w-5xl px-5 pb-24 text-ink-soft sm:px-8">Nothing here yet.</p>
      ) : layout === "wall" ? (
        <div className={wrap}>
          <div className="columns-2 gap-1 sm:gap-2 md:columns-3 xl:columns-4">
            {photos.map((src, i) => (
              <Reveal key={`${src}-${i}`} delay={wait(i)} className="mb-1 break-inside-avoid sm:mb-2">
                <Photo src={src} first={i < 2} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : layout === "stack" ? (
        <div className={wrap}>
          <div className="flex flex-col gap-10 md:gap-24">
            {photos.map((src, i) => (
              <Reveal
                key={`${src}-${i}`}
                delay={wait(i)}
                className={i % 2 === 0 ? "md:mr-auto md:w-[72%]" : "md:ml-auto md:w-[72%]"}
              >
                <Photo src={src} first={i < 2} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : layout === "pairs" ? (
        <div className={wrap}>
          <div className="grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-12 md:items-end md:gap-y-16">
            {photos.map((src, i) => (
              <Reveal key={`${src}-${i}`} delay={wait(i)} className={pairsClass(i, photos.length)}>
                <Photo src={src} first={i < 2} />
              </Reveal>
            ))}
          </div>
        </div>
      ) : (
        <div className={wrap}>
          <div className="grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-12 md:items-start md:gap-y-20">
            {photos.map((src, i) => (
              <Reveal key={`${src}-${i}`} delay={wait(i)} className={editorial[i % editorial.length]}>
                <Photo src={src} first={i < 2} />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </>
  );
}