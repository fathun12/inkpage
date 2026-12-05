"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { headerTabsDefaults, type HeaderTabs } from "@/config/header-tabs";
import { headerBgDefaults, type HeaderBg as HeaderBgSettings } from "@/config/header-bg";
import { HeaderBg } from "./header/HeaderBg";
import { TabText, tabClass } from "./header/TabText";
import "@/styles/header-bg.css";

type Props = {
  brand: string;
  home: string;
  items: { label: string; href: string }[];
  // The Customize preview sets this (its address is not the Home address).
  overlay?: boolean;
  // The Shop page has a site-page (a media strip at the top), so its header is transparent over it like on Home.
  shopOverlay?: boolean;
  // Hover and click effect of the menu tabs (Customize, Top bar, Menu tabs). Left out = the original look.
  tabs?: HeaderTabs;
  // Background of the bar (Customize, Bars & footer, Header background) and its media. Left out = the flat bar.
  bg?: HeaderBgSettings;
  bgMedia?: string | null;
};

// The brand is the username. On Home, at the very top of the page, the bar is transparent over the hero
// and the brand is big. Scrolling down makes it a normal bar again. Other pages always use the normal bar.
export function SiteHeader({
  brand,
  home,
  items,
  overlay,
  shopOverlay = false,
  tabs = headerTabsDefaults,
  bg = headerBgDefaults,
  bgMedia = null,
}: Props) {
  const pathname = usePathname();
  // On the main domain the owner's name is not in the address (/projects, not /zdtzer0/projects).
  // Cutting the name off both sides lets the same check work on both kinds of address.
  const clean = (path: string) => {
    if (path === home) return "/";
    return path.startsWith(`${home}/`) ? path.slice(home.length) : path;
  };
  const here = clean(pathname);
  const onHome = overlay ?? (here === "/" || (shopOverlay && here === "/shop"));
  const sentinel = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(true);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !onHome || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setTop(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [onHome]);

  // The entrance motion plays once per visit: after it is over, the page wrapper is marked.
  useEffect(() => {
    const root = sentinel.current?.closest(".site-root");
    if (!root) return;
    // 3 s as always, longer only when the owner made the entrance slower (--m-entrance, set by SiteFrame).
    const custom = parseInt(getComputedStyle(root).getPropertyValue("--m-entrance"), 10);
    const wait = Number.isFinite(custom) ? custom : 3000;
    const id = window.setTimeout(() => root.setAttribute("data-entered", ""), wait);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="pointer-events-none absolute left-0 top-0 h-10 w-px" />
      <header
        className="site-header"
        data-overlay={onHome ? "" : undefined}
        data-top={onHome && top ? "" : undefined}
      >
        <HeaderBg bg={bg} media={bgMedia} />
        <Link href={home} className="site-brand font-voice">
          {brand}
        </Link>
        {items.length > 1 && (
          <nav aria-label="Pages" className="site-nav">
            {items.map((item, i) => {
              const active = here === clean(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  style={{ "--i": i } as CSSProperties}
                  className={`site-nav-item ${tabClass(tabs)} border-b pb-0.5 transition-opacity duration-(--dur-base) ${
                    active ? "border-accent" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <TabText tabs={tabs} text={item.label} />
                </Link>
              );
            })}
          </nav>
        )}
      </header>
    </>
  );
}