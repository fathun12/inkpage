import "@/styles/shop-page.css";
import "@/styles/site-page-text.css";
import type { CSSProperties } from "react";
import { family } from "@/components/site/DesignHeading";
import { Img } from "@/components/ui/Img";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { luminance } from "@/config/background";
import {
  clampShift,
  spPositionParts,
  spRows,
  spSizeCss,
  spWidthCss,
  type SitePageContent,
  type SiteTextStyle,
  type SpPosition,
} from "@/config/site-page-text";
import { mediaKind } from "@/lib/site-view";

const layerClass = (pos: SpPosition) => {
  const p = spPositionParts[pos];
  return `sp-layer sp-v-${p.v} sp-h-${p.h}`;
};

function TextBlock({ content, look }: { content: SitePageContent; look: SiteTextStyle }) {
  const lines = [
    { Tag: "h2", text: content.main, s: look.main, cls: "font-display leading-[1.02] tracking-tight" },
    { Tag: "h3", text: content.h2, s: look.h2, cls: "font-display leading-[1.1] tracking-tight" },
    { Tag: "h4", text: content.h3, s: look.h3, cls: "font-body leading-snug" },
  ] as const;
  return (
    <div className="sp-text" style={{ "--sp-w": spWidthCss[look.width], textAlign: look.align } as CSSProperties}>
      {lines.map(({ Tag, text, s, cls }) =>
        text ? (
          <Tag
            key={Tag}
            className={`${cls} whitespace-pre-line`}
            style={{ color: s.color, fontFamily: family(s.font), fontSize: spSizeCss[s.size] }}
          >
            {text}
          </Tag>
        ) : null,
      )}
    </div>
  );
}

function Buttons({ buttons, color }: { buttons: SitePageContent["buttons"]; color: string }) {
  const ink = luminance(color) < 0.179 ? "#ffffff" : "#000000";
  return (
    <div className="sp-btns" style={{ "--sp-btn": color, "--sp-btn-ink": ink } as CSSProperties}>
      {buttons.map((b) => (
        <a key={`${b.url}-${b.label}`} href={b.url} target="_blank" rel="noopener noreferrer" className="sp-btn font-mono">
          {b.label}
        </a>
      ))}
    </div>
  );
}

// Guides for the Customize preview: the label zone, the 12 rows, the frame of the text and the bottom edge.
function Guides() {
  return (
    <div aria-hidden className="sp-guides">
      <div className="sp-guide-rows">
        {Array.from({ length: spRows }, (_, i) => (
          <span key={i} style={{ top: `${(i * 100) / spRows}%` }}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="sp-guide-frame" />
      <div className="sp-guide-zone">
        <span>Label zone</span>
      </div>
      <div className="sp-guide-pad" />
    </div>
  );
}

// A site-page of the Shop page: one media (picture, GIF or video) edge to edge.
// Height 0 = Auto: the strip has the shape of the media itself. Otherwise the height is in rem (at least that tall:
// it grows when the text needs more room) and the media is cropped; crop (0 top, 50 middle, 100 bottom) chooses
// which part of the media stays visible.
// fall = the first site-page, at the top, which falls in and carries the text and the buttons
// (the second one, above the footer, has neither).
export function ShopSitePage({
  url,
  height,
  crop = 50,
  fall = true,
  content,
  look,
  guides = false,
}: {
  url: string;
  height: number;
  crop?: number;
  fall?: boolean;
  content?: SitePageContent;
  look?: SiteTextStyle;
  guides?: boolean;
}) {
  const auto = height === 0;
  const fit = auto
    ? "block h-auto w-full [grid-area:1/1]"
    : "absolute inset-0 block size-full object-cover [object-position:50%_var(--crop)]";

  const hasText = Boolean(content && (content.main || content.h2 || content.h3));
  const hasButtons = Boolean(content && content.buttons.length > 0);
  const together = Boolean(look && hasText && hasButtons && look.pos === look.btnPos);

  const layers =
    fall && content && look && (hasText || hasButtons) ? (
      together ? (
        <div className={layerClass(look.pos)} style={{ "--dy": clampShift(look.pos, look.dy) } as CSSProperties}>
          <TextBlock content={content} look={look} />
          <Buttons buttons={content.buttons} color={look.btnColor} />
        </div>
      ) : (
        <>
          {hasText && (
            <div className={layerClass(look.pos)} style={{ "--dy": clampShift(look.pos, look.dy) } as CSSProperties}>
              <TextBlock content={content} look={look} />
            </div>
          )}
          {hasButtons && (
            <div
              className={layerClass(look.btnPos)}
              style={{ "--dy": clampShift(look.btnPos, look.btnDy) } as CSSProperties}
            >
              <Buttons buttons={content.buttons} color={look.btnColor} />
            </div>
          )}
        </>
      )
    ) : null;

  const section = (
    <section
      aria-label={fall ? "Shop news" : "Shop news, second"}
      data-lazy-zone
      className="relative grid w-full grid-cols-[minmax(0,1fr)] overflow-hidden site-black"
      style={auto ? undefined : ({ minHeight: `${height}rem`, "--crop": `${crop}%` } as CSSProperties)}
    >
      {mediaKind(url) === "video" ? (
        <LazyVideo src={url} eager={fall} className={fit} />
      ) : (
        <Img src={url} loading={fall ? "eager" : "lazy"} className={fit} />
      )}
      {layers}
      {guides && fall && <Guides />}
    </section>
  );
  return fall ? <div className="shop-site relative">{section}</div> : section;
}