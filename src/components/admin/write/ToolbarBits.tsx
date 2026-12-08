"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "@/styles/footnote.css";

// The pieces the floating menus of the editor share: icons, buttons and the one look of every floating bar
// (the same surface, thin line, soft shadow and radius as the admin panels).

const shapes = {
  bold: (
    <>
      <path d="M6 4h8a4 4 0 0 1 0 8H6z" />
      <path d="M6 12h9a4 4 0 0 1 0 8H6z" />
    </>
  ),
  italic: <path d="M19 4h-9M14 20H5M15 4 9 20" />,
  underline: <path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" />,
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
  marker: (
    <>
      <path d="m9 11-6 6v3h9l3-3" />
      <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
    </>
  ),
  eraser: (
    <>
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
      <path d="M22 21H7M5 11l9 9" />
    </>
  ),
  pilcrow: <path d="M13 4v16M17 4v16M19 4H9.5a4.5 4.5 0 0 0 0 9H13" />,
  text: <path d="M4 6h16M4 11h16M4 16h10" />,
  h2: <path d="M4 12h8M4 18V6M12 18V6M21 18h-4c0-4 4-3 4-6 0-1.5-2-2.5-4-1" />,
  h3: (
    <path d="M4 12h8M4 18V6M12 18V6M17.5 10.5c1.7-1 3.5 0 3.5 1.5a2 2 0 0 1-2 2M17 17.5c2 1.5 4 .3 4-1.5a2 2 0 0 0-2-2" />
  ),
  quote: <path d="M5 5v14M10 8h9M10 12h9M10 16h6" />,
  bullets: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  numbers: <path d="M10 6h11M10 12h11M10 18h11M4 10h2M4 6h1v4M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />,
  rtl: <path d="M21 6h-9M21 12h-9M21 18h-9M8 8l-4 4 4 4" />,
  footnote: (
    <>
      <path d="M4 8h7M4 14h16M4 19h12" />
      <path d="M17 3v6M14.4 4.5l5.2 3M19.6 4.5l-5.2 3" />
    </>
  ),
  superscript: (
    <>
      <path d="m4 19 8-8M12 19 4 11" />
      <path d="M20 12h-4c0-1.5.4-2 1.5-2.5S20 8.7 20 7.5C20 6.4 19.1 6 18 6s-2 .5-2 1.5" />
    </>
  ),
  sigma: <path d="M18 7V5H6l6 7-6 7h12v-2" />,
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </>
  ),
  table: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 10v10" />
    </>
  ),
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />,
  divider: <path d="M4 12h2M11 12h2M18 12h2" />,
  dots: (
    <>
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  trash: <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  rowAdd: (
    <>
      <rect x="3" y="3" width="18" height="10" rx="2" />
      <path d="M3 8h18M12 16v5M9.5 18.5h5" />
    </>
  ),
  rowRemove: (
    <>
      <rect x="3" y="3" width="18" height="10" rx="2" />
      <path d="M3 8h18M9.5 18.5h5" />
    </>
  ),
  colAdd: (
    <>
      <rect x="3" y="3" width="10" height="18" rx="2" />
      <path d="M8 3v18M16 12h5M18.5 9.5v5" />
    </>
  ),
  colRemove: (
    <>
      <rect x="3" y="3" width="10" height="18" rx="2" />
      <path d="M8 3v18M16 12h5" />
    </>
  ),
  header: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18" strokeWidth="3" />
      <path d="M9 9v11" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type GlyphName = keyof typeof shapes;

export function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {shapes[name]}
    </svg>
  );
}

// One look for every floating bar: the admin surface, a thin line, a soft shadow.
export const barClass =
  "flex items-center gap-0.5 rounded-xl border border-line bg-surface p-1 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_rgb(0_0_0/0.06)]";

// A text box inside a bar (link address, formula).
export const fieldClass =
  "h-8 rounded-lg bg-highlight px-3 text-sm text-ink outline-none placeholder:text-ink-soft";

// Shortcuts that really exist (Tiptap's own, plus Mod+Alt+F for footnotes).
export const hints = {
  bold: "Mod+B",
  italic: "Mod+I",
  underline: "Mod+U",
  mark: "Mod+Shift+H",
  paragraph: "Mod+Alt+0",
  h2: "Mod+Alt+2",
  h3: "Mod+Alt+3",
  quote: "Mod+Shift+B",
  bullet: "Mod+Shift+8",
  ordered: "Mod+Shift+7",
  superscript: "Mod+.",
  note: "Mod+Alt+F",
} as const;

// "Mod+Alt+F" becomes "Ctrl+Alt+F", or the Mac symbols. Only called while drawing menus (browser only).
export function keys(combo: string): string {
  const mac = /Mac|iPhone|iPad/i.test(navigator.userAgent);
  const names: Record<string, string> = mac
    ? { Mod: "\u2318", Alt: "\u2325", Shift: "\u21E7" }
    : { Mod: "Ctrl", Alt: "Alt", Shift: "Shift" };
  return combo
    .split("+")
    .map((part) => names[part] ?? part)
    .join(mac ? "" : "+");
}

type ToolProps = { label: string; hint?: string; active?: boolean; onRun: () => void; children: ReactNode };

// An icon button. mousedown is cancelled so the click never steals the selection from the editor.
export function Tool({ label, hint, active = false, onRun, children }: ToolProps) {
  const title = hint ? `${label} (${keys(hint)})` : label;
  return (
    <button
      type="button"
      title={title}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onRun}
      className={cn(
        "grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors duration-(--dur-fast)",
        active
          ? "bg-highlight text-ink shadow-[inset_0_0_0_1px_var(--c-ink)]"
          : "text-ink-soft hover:bg-highlight hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

type SwatchProps = { label: string; color: string; active: boolean; onRun: () => void };

// A round color. It uses the same color as the result in the article.
export function Swatch({ label, color, active, onRun }: SwatchProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onRun}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-highlight"
    >
      <span
        className={cn(
          "size-5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18)]",
          active && "outline outline-2 outline-offset-2 outline-ink",
        )}
        style={{ backgroundColor: color }}
      />
    </button>
  );
}

export function Divider() {
  return <span className="mx-0.5 h-5 w-px shrink-0 bg-line" aria-hidden="true" />;
}

// A small bar of icons that opens under a toolbar button.
export function Pop({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="toolbar" aria-label={label} className={cn("absolute left-0 top-full z-10 mt-1.5", barClass)}>
      {children}
    </div>
  );
}

// The colors of the highlight, the same as in article.css.
export const markColors: Record<string, string> = {
  yellow: "rgb(255 226 120)",
  green: "rgb(150 224 160)",
  blue: "rgb(150 200 255)",
  pink: "rgb(255 175 205)",
};