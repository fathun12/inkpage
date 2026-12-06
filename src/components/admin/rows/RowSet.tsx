"use client";

import "@/styles/admin-rows.css";
import { Fragment, useContext, useState, type FormEvent, type ReactNode } from "react";
import { PanelBlock } from "@/components/admin/panel/PanelBlock";
import { PanelDirty } from "@/components/admin/panel/panel-dirty";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import type { AdminIconName } from "@/config/admin-menu";

// One place for a row. The field names use the index of the slot, so the server reads them as before.
export type RowSlot = {
  // The inputs of the row, filled with what is saved.
  fields: ReactNode;
  // The same inputs but empty. Only needed when the slot is saved: it is used when you remove the row and add it again.
  blank?: ReactNode;
  // Hidden inputs sent when a saved row is removed (for example remove_banner0, so its media is deleted).
  removed?: ReactNode;
  thumb?: ReactNode;
  // Saved values of the fields that feed the pill (full field names), for the first picture of the pill.
  values: Record<string, string>;
};

type Props = {
  noun: string;
  icon: AdminIconName;
  // Slots (0-based) that have saved data.
  filled: number[];
  // ALL the slots, from 0 to the limit.
  slots: RowSlot[];
  // Field names without the index. The first one with text is the title of the pill / of the meta line.
  titleFrom: string[];
  metaFrom: string[];
  fallbackTitle: string;
  fallbackMeta: string;
};

// Rows that you add and remove: a compact pill for each, and the full form of the picked one at the right.
// Removing only takes the row out of the form: nothing changes on the website until you press Save.
export function RowSet({ noun, icon, filled, slots, titleFrom, metaFrom, fallbackTitle, fallbackMeta }: Props) {
  const markDirty = useContext(PanelDirty);
  const [used, setUsed] = useState<number[]>(filled);
  const [dropped, setDropped] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const max = slots.length;

  const pick = (i: number, bases: string[]): string => {
    for (const base of bases) {
      const key = `${base}${i}`;
      const saved = dropped.includes(i) ? "" : (slots[i].values[key] ?? "");
      const value = (typed[key] ?? saved).trim();
      if (value) return value;
    }
    return "";
  };

  const add = () => {
    const free = slots.map((_, i) => i).find((i) => !used.includes(i));
    if (free === undefined) return;
    setUsed([...used, free].sort((a, b) => a - b));
    setOpen(free);
    markDirty();
  };

  const remove = (i: number) => {
    setUsed(used.filter((x) => x !== i));
    setDropped((d) => (d.includes(i) ? d : [...d, i]));
    setTyped((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.endsWith(`_${i}`))));
    setOpen(null);
    markDirty();
  };

  // What you type in the open row shows in its pill at once.
  const onInput = (e: FormEvent<HTMLElement>) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (!target.name) return;
    const { name, value } = target;
    setTyped((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="rs" data-split={open !== null ? "" : undefined}>
      <div className="rs-list">
        <div className="rs-bar">
          <span className="rs-count">
            {used.length} of {max}
          </span>
          <button
            type="button"
            className="pl-add"
            onClick={add}
            disabled={used.length >= max}
            title={used.length >= max ? `At most ${max}` : undefined}
          >
            <AdminIcon name="plus" className="size-3.5" />
            Add
          </button>
        </div>
        {used.length === 0 && <p className="rs-empty">Nothing here yet. Press Add.</p>}
        <ul className="rs-pills">
          {used.map((i) => (
            <li key={i}>
              <div className="pl" data-on={open === i ? "" : undefined}>
                <button
                  type="button"
                  className="pl-main"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? null : i)}
                >
                  {(!dropped.includes(i) && slots[i].thumb) || (
                    <span className="pl-thumb pl-thumb-empty grid place-items-center text-ink-soft">
                      <AdminIcon name={icon} />
                    </span>
                  )}
                  <span className="pl-text">
                    <span className="pl-name">{pick(i, titleFrom) || fallbackTitle}</span>
                    <span className="pl-meta">{pick(i, metaFrom) || fallbackMeta}</span>
                  </span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Every row stays in the form, so it is sent on Save. Only the picked one is visible. */}
      <div className="rs-child" hidden={open === null}>
        {open !== null && (
          <div className="rs-child-head">
            <h4 className="rs-child-title">
              {noun} {used.indexOf(open) + 1}
            </h4>
            <button type="button" className="pn-x" aria-label="Close panel" onClick={() => setOpen(null)}>
              <AdminIcon name="close" />
            </button>
          </div>
        )}
        {used.map((i) => (
          <div key={i} className="rs-editor" hidden={open !== i} onInput={onInput}>
            {dropped.includes(i) ? (slots[i].blank ?? slots[i].fields) : slots[i].fields}
            <PanelBlock kind="danger" hint="It leaves the website when you press Save.">
              <button type="button" className="rs-remove" onClick={() => remove(i)}>
                Remove this {noun.toLowerCase()}
              </button>
            </PanelBlock>
          </div>
        ))}
      </div>

      {slots.map((slot, i) => (dropped.includes(i) ? <Fragment key={i}>{slot.removed}</Fragment> : null))}
    </div>
  );
}