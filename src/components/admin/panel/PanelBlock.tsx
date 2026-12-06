import "@/styles/admin-panel.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { Movable } from "./Movable";

export type BlockKindName = "text" | "info" | "link" | "media" | "options" | "danger";

const tags: Record<BlockKindName, string> = {
  text: "Text",
  info: "Details",
  link: "Link",
  media: "Media",
  options: "Options",
  danger: "Danger zone",
};

// A titled group of inputs. The kind sets its look, so a text box and a media picker never look alike.
export function PanelBlock({ kind, hint, children }: { kind: BlockKindName; hint?: string; children: ReactNode }) {
  return (
    <section className="pb" data-kind={kind}>
      <header className="pb-head">
        <span className="pb-tag">{tags[kind]}</span>
        {hint && <p className="pb-hint">{hint}</p>}
      </header>
      {children}
    </section>
  );
}

export function CloseLink({ href }: { href: string }) {
  return (
    <Link href={href} aria-label="Close panel" className="pn-x">
      <AdminIcon name="close" />
    </Link>
  );
}

// panelId names the panel on its screen, so its place is remembered. The list is "list"; a panel that opens
// next to a list must say "child" (the forms already do that by themselves).
type FrameProps = { title: string; headRight?: ReactNode; closeHref?: string; panelId?: string; children: ReactNode };

// A panel that is not a form (the list of pills, the type picker).
export function PanelFrame({ title, headRight, closeHref, panelId = "list", children }: FrameProps) {
  return (
    <Movable panelId={panelId} className="pn">
      <header className="pn-head" data-drag="">
        <div className="pn-head-l">
          <h2 className="pn-title">{title}</h2>
        </div>
        <div className="pn-head-r">
          {headRight}
          {closeHref && <CloseLink href={closeHref} />}
        </div>
      </header>
      <div className="pn-body">{children}</div>
    </Movable>
  );
}