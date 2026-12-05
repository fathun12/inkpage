import Link from "next/link";
import type { ReactNode } from "react";
import {
  footerDefaults,
  footerSlots,
  type FooterAlign,
  type FooterBandSize,
  type FooterBlock,
  type FooterSlot,
  type FooterStyle,
} from "@/config/footer-style";
import { exploreGroups } from "@/config/footer-explore";
import { siteConfig } from "@/config/site";
import type { SocialItem } from "@/types/block";
import { NewsTicker, type NewsProps } from "./NewsBar";
import { BigName } from "./footer/BigName";
import { FooterBg } from "./footer/FooterBg";
import { FooterMedia } from "./footer/FooterMedia";
import { LinkText, linkClass } from "./footer/link-effects";
import { Reveal } from "./Reveal";
import { ThemeSwitch, type Mode } from "./ThemeSwitch";
import { WhatsAppLink } from "./WhatsAppLink";
import "@/styles/footer-bg.css";
import "@/styles/footer-text.css";

type NavItem = { label: string; href: string };
type Props = {
  brand: string;
  name?: string | null;
  bio?: string | null;
  note: string | null;
  socials: SocialItem[];
  contactEmail?: string | null;
  whatsapp?: string | null;
  nav?: NavItem[];
  // Only the Customize preview sets this, so the buttons change the preview box and not the whole page.
  modeControl?: { value: Mode; onChange: (mode: Mode) => void };
  // The news in the black band (also the clock and the countdown). Left out = no news in the footer.
  news?: NewsProps;
  // Layout of the footer (Customize). Left out = the original look.
  layout?: FooterStyle;
  // The picture, GIF or video behind the footer (shown when Background = Media). Left out = none.
  media?: string | null;
};

const heading = "text-sm font-semibold opacity-80";

const boxAlign: Record<FooterAlign, string> = {
  left: "items-start text-left",
  center: "items-center text-center",
  right: "items-end text-right",
};

const slotStart: Record<FooterSlot, string> = {
  left: "sm:col-start-1",
  middle: "sm:col-start-2",
  right: "sm:col-start-3",
};
const bandText: Record<FooterBandSize, string> = {
  small: "text-[11px]",
  normal: "text-xs",
  large: "text-sm",
  huge: "text-base",
};

export function SiteFooter({
  brand,
  name,
  bio,
  note,
  socials,
  contactEmail = null,
  whatsapp = null,
  nav = [],
  modeControl,
  news,
  layout = footerDefaults,
  media = null,
}: Props) {
  const hasNote = Boolean(name || bio || note);
  const hasNav = nav.length > 0;
  const full = layout.mode === "full";
  const wrap = full ? "w-full" : "mx-auto max-w-5xl";
  const band = layout.band;
  const bandWrap = band.mode === "follow" ? wrap : band.mode === "full" ? "w-full" : "mx-auto max-w-5xl";
  // Hover effect of the links in Explore and Connect (Customize, Footer, Link hover).
  const effect = layout.links.effect;
  const link = `${linkClass(effect)} text-sm`;
  // Pinned curtain: Explore in short groups (Pages, Writing, Product), so the footer fits one screen.
  const grouped = layout.curtain.mode === "pinned";

  const blocks: Record<FooterBlock, ReactNode | null> = {
    note: hasNote ? (
      <div className={`flex flex-col gap-3 ${boxAlign[layout.align.note]}`}>
        <p className={heading}>Note</p>
        {name && <p className="font-display text-base font-normal leading-tight">{name}</p>}
        {bio && <p className="max-w-xs whitespace-pre-line text-xs opacity-70">{bio}</p>}
        {note && <p className="max-w-xs whitespace-pre-line text-sm opacity-70">{note}</p>}
      </div>
    ) : null,
    explore: hasNav ? (
      <nav aria-label="Footer" className={`flex flex-col gap-4 ${boxAlign[layout.align.explore]}`}>
        <p className={heading}>Explore</p>
        <div className={grouped ? "sf-groups" : undefined}>
          {(grouped ? exploreGroups(nav) : [{ id: "all", title: "", items: nav }]).map((group) => (
            <div key={group.id} className={`flex flex-col gap-2.5 ${boxAlign[layout.align.explore]}`}>
              {group.title && <p className="text-xs opacity-60">{group.title}</p>}
              <ul className={`flex flex-col gap-2.5 ${boxAlign[layout.align.explore]}`}>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={link}>
                      <LinkText effect={effect} text={item.label} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>
    ) : null,
    connect: (
      <div className={`flex flex-col gap-4 ${boxAlign[layout.align.connect]}`}>
        <p className={heading}>Connect</p>
        <ul className={`flex flex-col gap-2.5 ${boxAlign[layout.align.connect]}`}>
          {contactEmail && (
            <li>
              <a href={`mailto:${contactEmail}`} className={`${link} break-all`}>
                <LinkText effect={effect} text={contactEmail} />
              </a>
            </li>
          )}
          <li>
            <WhatsAppLink number={whatsapp} className={link} label={<LinkText effect={effect} text="WhatsApp" />} />
          </li>
          {socials.map((item) => (
            <li key={item.url}>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className={link}>
                <LinkText effect={effect} text={item.label} /> <span aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    ),
  };
  // Each column (Left, Middle, Right) holds the blocks that picked it, in the order of the list.
  const columns = footerSlots
    .map((slot) => ({
      slot,
      ids: layout.order.filter((id) => blocks[id] !== null && layout.slot[id] === slot),
    }))
    .filter((c) => c.ids.length > 0);

  const above = layout.brandSpot === "above";
  // The name, very large (the username). Below the columns it is cut off by the band. Decorative.
  const bigName = (
    <BigName
      text={brand}
      above={above}
      align={layout.brandAlign}
      look={layout.bigName}
      pinned={layout.curtain.mode === "pinned"}
    />
  );

  return (
    <footer className="sf">
      {/* Upper part: the Tertiary color. */}
      <div
        data-bg={layout.bg.source}
        data-mode={layout.bg.mode}
        className={`sf-top relative isolate px-5 pt-14 sm:px-8 sm:pt-20 ${
          layout.bg.source === "secondary" ? "bg-band text-band-ink" : "bg-tertiary text-tertiary-ink"
        }`}
      >
        <FooterBg bg={layout.bg} />
        {layout.bg.mode === "media" && media && <FooterMedia url={media} />}
        <div className={`${wrap} sf-wrap`}>
          {above && bigName}
          <div
            data-color={layout.text.color}
            data-size={layout.text.size}
            className={`ft ${
              full ? "flex flex-col gap-12 sm:flex-row sm:justify-between" : "grid gap-12 sm:grid-cols-3"
            }`}
          >
            {columns.map((column, ci) => (
              <div
                key={column.slot}
                className={`flex flex-col gap-10 ${full ? "sm:min-w-48" : slotStart[column.slot]}`}
              >
                {column.ids.map((id, i) => (
                  <div key={id} style={{ marginTop: `${layout.shift[id]}rem` }}>
                    <Reveal delay={(ci + i) * 100}>{blocks[id]}</Reveal>
                  </div>
                ))}
              </div>
            ))}
          </div>
          {!above && bigName}
        </div>
      </div>

      {/* Full-width band, thin: copyright, news, color mode, back to top. */}
      <div className="bg-band px-5 text-band-ink sm:px-8">
        <div
          className={`${bandWrap} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)]`}
          style={band.space === 0 ? undefined : { paddingBlock: `${0.625 + band.space}rem` }}
        >
          <p className={`${bandText[band.size]} opacity-70 lg:col-start-1 lg:row-start-1`}>
            © {new Date().getFullYear()}{" "}
            <a
              href={siteConfig.credit.author.url}
              target="_blank"
              rel="noopener noreferrer"
              className="site-ul relative z-10 cursor-pointer"
            >
              {name || brand}
            </a>
          </p>
          {news && (
            <div className="order-last flex min-w-0 basis-full justify-center lg:order-none lg:col-start-2 lg:row-start-1 lg:basis-auto">
              <NewsTicker {...news} band={band} />
            </div>
          )}
          <div className="flex items-center gap-3 lg:col-start-3 lg:row-start-1 lg:justify-self-end">
            <ThemeSwitch control={modeControl} />
            <a
              href="#"
              aria-label="Back to top"
              className="inline-flex size-7 shrink-0 items-center justify-center border border-band-ink font-mono text-xs transition-colors duration-(--dur-base) hover:bg-band-ink hover:text-band"
            >
              <span aria-hidden>↑</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}