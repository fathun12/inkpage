"use client";

import "@/styles/admin-menu.css";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { adminMenu, isItemActive, type MenuGroup } from "@/config/admin-menu";
import { routes } from "@/config/site";
import { cn } from "@/lib/utils";
import { AdminIcon } from "./AdminIcon";

type Props = { brand: string; username: string; children: ReactNode };

// Left column of the admin: brand, the branched tree, your page address, and (children) the log out button.
// On a phone it folds into a "Menu" button.
export function BranchMenu({ brand, username, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <aside className="px-5 pb-4 pt-6 md:sticky md:top-0 md:flex md:h-screen md:w-64 md:shrink-0 md:flex-col md:overflow-y-auto md:px-6 md:pb-6">
      <div className="flex items-center justify-between">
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

      <div id="admin-menu" className={cn("mt-6 flex-1 flex-col", open ? "flex" : "hidden md:flex")}>
        <Suspense fallback={null}>
          <Tree onNavigate={() => setOpen(false)} />
        </Suspense>
        <div className="mt-8 flex flex-col items-start gap-3 md:mt-auto">
          <a
            href={routes.profile(username)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-sm text-ink-soft hover:text-ink"
          >
            /{username}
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
  // A group opens by itself when you are inside it. Your own click on its title wins over that.
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const isOpen = (group: MenuGroup) =>
    manual[group.id] ?? group.items.some((item) => isItemActive(item, pathname, tab, section));

  return (
    <nav aria-label="Admin" className="flex flex-col gap-3">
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

  return (
    <section className="bm-group" data-open={open} data-active={activeIdx >= 0 ? "" : undefined}>
      <button type="button" className="bm-title" aria-expanded={open} onClick={onToggle}>
        <span>{group.label}</span>
        <AdminIcon name="chevron" className="bm-chev size-3.5" />
      </button>
      <div className="bm-fold" inert={!open}>
        <ul className="bm-items">
          {group.items.map((item, i) => (
            <li
              key={item.id}
              className="bm-item"
              data-lit={activeIdx < 0 ? undefined : i < activeIdx ? "path" : i === activeIdx ? "end" : undefined}
            >
              <Link
                href={item.href}
                className="bm-link"
                aria-current={i === activeIdx ? "page" : undefined}
                onClick={onNavigate}
              >
                <AdminIcon name={item.icon} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}