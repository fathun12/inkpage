import type { ReactNode } from "react";
import { NewLink, PillLink } from "@/components/admin/panel/EditLinks";
import { EditSync } from "@/components/admin/panel/EditSync";
import { PanelFrame } from "@/components/admin/panel/PanelBlock";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { Img } from "@/components/ui/Img";
import type { MediaKind } from "@/lib/site-view";
import type { BlockView } from "@/types/block";

export type ItemRow = {
  id: string;
  title: string;
  meta: string;
  thumb: { src: string; kind: MediaKind } | null;
  // Small icon buttons at the right of the pill.
  tools?: ReactNode;
};

type Props = {
  title: string;
  rows: ItemRow[];
  // The ids of the open panels (from ?edit=). Their pills are lit.
  selectedIds: string[];
  // A fixed first pill (for example the title and text of a page).
  pinned?: { id: string; label: string; meta: string };
  canAdd?: boolean;
  // Drawn inside the list panel, above the pills (a filter, a note).
  above?: ReactNode;
  empty: string;
  // The panels at the right (null = none open). There can be several.
  panel: ReactNode;
};

export function withParam(base: string, key: string, value: string): string {
  return `${base}${base.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

// New order of ALL blocks when two blocks swap places.
export function swapOrder(all: BlockView[], a: string, b: string): string {
  const ids = all.map((x) => x.id);
  const i = ids.indexOf(a);
  const j = ids.indexOf(b);
  if (i < 0 || j < 0) return ids.join(",");
  [ids[i], ids[j]] = [ids[j], ids[i]];
  return ids.join(",");
}

// An empty slot, so the buttons of every pill stay in line.
export function Gap() {
  return <span className="pl-btn" aria-hidden="true" />;
}

function Thumb({ thumb }: { thumb: ItemRow["thumb"] }) {
  if (!thumb) return <span className="pl-thumb pl-thumb-empty" aria-hidden="true" />;
  if (thumb.kind === "video") return <video src={`${thumb.src}#t=0.1`} muted preload="metadata" className="pl-thumb" />;
  return <Img src={thumb.src} className="pl-thumb" />;
}

// The workspace of a list: the pills at the left, and the panels of the picked pills at the right.
// Several panels can be open at once. EditSync remembers which ones, for as long as the tab lives.
export function ItemWorkspace({ title, rows, selectedIds, pinned, canAdd = true, above, empty, panel }: Props) {
  const known = [...(pinned ? [pinned.id] : []), ...rows.map((row) => row.id)];
  return (
    <div className="pn-row" data-split={panel ? "" : undefined}>
      <EditSync known={known} />
      <PanelFrame
        title={title}
        headRight={
          canAdd ? (
            <NewLink className="pl-add">
              <AdminIcon name="plus" className="size-3.5" />
              Add
            </NewLink>
          ) : undefined
        }
      >
        {above}
        <ul className="flex flex-col gap-1">
          {pinned && (
            <li>
              <div className="pl" data-on={selectedIds.includes(pinned.id) ? "" : undefined}>
                <PillLink id={pinned.id} className="pl-main">
                  <span className="pl-thumb pl-thumb-empty grid place-items-center text-ink-soft">
                    <AdminIcon name="edit" />
                  </span>
                  <span className="pl-text">
                    <span className="pl-name">{pinned.label}</span>
                    <span className="pl-meta">{pinned.meta}</span>
                  </span>
                </PillLink>
              </div>
            </li>
          )}
          {rows.map((row) => (
            <li key={row.id}>
              <div className="pl" data-on={selectedIds.includes(row.id) ? "" : undefined}>
                <PillLink id={row.id} className="pl-main">
                  <Thumb thumb={row.thumb} />
                  <span className="pl-text">
                    <span className="pl-name">{row.title}</span>
                    <span className="pl-meta">{row.meta}</span>
                  </span>
                </PillLink>
                {row.tools && <div className="pl-tools">{row.tools}</div>}
              </div>
            </li>
          ))}
        </ul>
        {rows.length === 0 && <p className="font-mono text-sm text-ink-soft">{empty}</p>}
      </PanelFrame>
      {panel}
    </div>
  );
}