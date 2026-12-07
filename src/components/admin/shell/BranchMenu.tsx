"use client";

import "@/styles/admin-menu.css";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { askReveal } from "@/components/admin/panel/canvas-reveal";
import { adminMenu, isItemActive, type MenuGroup } from "@/config/admin-menu";
import { routes } from "@/config/site";
import { cn } from "@/lib/utils";
import { AdminIcon } from "./AdminIcon";
import { TidyButton } from "./TidyButton";

type Props = { brand: string; username: string; children: ReactNode };

// Geometry of the branch lines. ROW must be the same as the height of .bm-link and .bm-title in admin-menu.css.
const ROW = 32;
const R = 9; // radius of the round turn
const TRUNK = 0.5; // x of a trunk (half a pixel keeps a 1px line sharp)
const END = 13; // x where a child branch reaches its item
const T_END = 14; // x where the elbow of a group reaches its title
const T_Y = ROW / 2 - 0.5; // vertical middle of a title

const rowY = (k: number) => k * ROW + ROW / 2 - 0.5;
const branch = (k: number) => `M ${TRUNK} ${rowY(k) - R} A ${R} ${R} 0 0 0 ${TRUNK + R} ${rowY(k)} H ${END}`;
const reach = (k: number) => `M ${TRUNK} 0 V ${rowY(k) - R} A ${R} ${R} 0 0 0 ${TRUNK + R} ${rowY(k)} H ${END}`;
// The elbow from the main trunk (at the left) to the title of a group.
const elbow = `M ${TRUNK} 0 V ${T_Y - R} A ${R} ${R} 0 0 0 ${TRUNK + R} ${T_Y} H ${T_END}`;

// Left column of the admin: brand, the branched tree (it scrolls on its own, without a scrollbar),
// your page address and the log out button. On a phone it folds into a "Menu" button.
export function BranchMenu({ brand, username, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="px-5 pb-4 pt-6 md:flex md:h-dvh md:w-72 md:shrink-0 md:flex-col md:px-6 md:pb-6">
      <div className="flex shrink-0 items-center justify-between">
        <span className="font-display text-xl font-medium tracking-tight">{brand}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-menu"
          onClick={() => setOpen((o) => !o)}
          className="ink-border rounded-md px-3 py-1.5 text-sm md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div id="admin-menu" className={cn("mt-4 min-h-0 flex-1 flex-col", open ? "flex" : "hidden md:flex")}>
        <div className="bm-scroll min-h-0 flex-1">
          <Suspense fallback={null}>
            <Tree onNavigate={() => setOpen(false)} />
          </Suspense>
        </div>
        <div className="mt-4 flex shrink-0 flex-col items-start gap-3">
          <TidyButton />
          <a
            href={routes.profile(username)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-sm text-ink-soft hover:text-ink"
          >
            Visit site
            <AdminIcon name="external" className="size-3.5" />
          </a>
          {children}
        </div>
      </div>
    </aside>
  );
}

function Tree({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const tab = params.get("tab");
  const section = params.get("s");
  const navRef = useRef<HTMLElement>(null);
  // A group opens by itself when you are inside it. Your own click on its title wins over that.
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const isOpen = (group: MenuGroup) =>
    manual[group.id] ?? group.items.some((item) => isItemActive(item, pathname, tab, section));

  // The scrollbar is hidden, so the page you are on is brought into view (after the group has unfolded).
  useEffect(() => {
    const id = window.setTimeout(() => {
      navRef.current
        ?.querySelector('[aria-current="page"]')
        ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 320);
    return () => window.clearTimeout(id);
  }, [pathname, tab, section]);

  return (
    <nav ref={navRef} aria-label="Admin" className="flex flex-col">
      {adminMenu.map((group) => (
        <Group
          key={group.id}
          group={group}
          pathname={pathname}
          tab={tab}
          section={section}
          open={isOpen(group)}
          onToggle={() => setManual((m) => ({ ...m, [group.id]: !isOpen(group) }))}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}

type GroupProps = {
  group: MenuGroup;
  pathname: string;
  tab: string | null;
  section: string | null;
  open: boolean;
  onToggle: () => void;
  onNavigate: () => void;
};

function Group({ group, pathname, tab, section, open, onToggle, onNavigate }: GroupProps) {
  const activeIdx = group.items.findIndex((item) => isItemActive(item, pathname, tab, section));
  const count = group.items.length;
  const on = activeIdx >= 0 ? "" : undefined;

  return (
    <section className="bm-group" data-open={open} data-active={on}>
      <button type="button" className="bm-title" aria-expanded={open} onClick={onToggle}>
        <svg className="bm-elbow" width={T_END + 1} height={ROW} aria-hidden="true">
          <path className="bm-base" d={elbow} />
          <path className="bm-reach bm-reach-parent" pathLength={1} d={elbow} data-on={on} />
        </svg>
        <span>{group.label}</span>
        <span className="bm-count" aria-hidden="true">
          {count}
        </span>
      </button>
      <div className="bm-fold" inert={!open}>
        <div className="bm-clip">
          <div className="bm-tree">
            <svg className="bm-lines" width={END + 3} height={count * ROW} aria-hidden="true">
              <path className="bm-base" d={`M ${TRUNK} 0 V ${rowY(count - 1) - R}`} />
              {group.items.map((item, k) => (
                <path key={item.id} className="bm-base" d={branch(k)} />
              ))}
              {group.items.map((item, k) => (
                <path
                  key={item.id}
                  className="bm-reach"
                  pathLength={1}
                  d={reach(k)}
                  data-on={k === activeIdx ? "" : undefined}
                />
              ))}
              {group.items.map((item, k) => (
                <circle
                  key={item.id}
                  className="bm-dot"
                  cx={END}
                  cy={rowY(k)}
                  r={2.5}
                  data-on={k === activeIdx ? "" : undefined}
                />
              ))}
            </svg>
            <ul className="bm-items">
              {group.items.map((item, i) => (
                <li key={item.id} className="bm-item">
                  <Link
                    href={item.href}
                    className="bm-link"
                    aria-current={i === activeIdx ? "page" : undefined}
                    onClick={() => {
                      // The main panel of the screen you go to is brought into view when it appears.
                      askReveal("list");
                      askReveal("form");
                      onNavigate();
                    }}
                  >
                    <AdminIcon name={item.icon} />
                    <span className="bm-label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}