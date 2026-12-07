"use client";

import "@/styles/admin-rows.css";
import { Fragment, useContext, useState, type FormEvent, type ReactNode } from "react";
import { askReveal } from "@/components/admin/panel/canvas-reveal";
import { Movable, raisePanel } from "@/components/admin/panel/Movable";
import { PanelBlock } from "@/components/admin/panel/PanelBlock";
import { PanelDirty } from "@/components/admin/panel/panel-dirty";
import { useOpenPanels } from "@/components/admin/panel/useOpenPanels";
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

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Rows that you add and remove: a compact pill for each, and every picked row in its OWN panel (at the right of the
// main panel, draggable like every panel). SEVERAL panels can be open at once. Which ones are open is kept outside
// the form (panel-open.ts), so a Save, or going to another folder and back, does not close them: only the x does.
// All the rows stay inside the form of the page, so one Save sends everything. Removing only takes the row out of
// the form: nothing changes on the website until you press Save.
export function RowSet({ noun, icon, filled, slots, titleFrom, metaFrom, fallbackTitle, fallbackMeta }: Props) {
  const markDirty = useContext(PanelDirty);
  const { open, show, hide } = useOpenPanels();
  const [used, setUsed] = useState<number[]>(filled);
  const [dropped, setDropped] = useState<number[]>([]);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const max = slots.length;
  const scope = slug(noun);
  const panelOf = (i: number) => `row-${scope}-${i}`;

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
    askReveal(panelOf(free));
    show(panelOf(free));
    markDirty();
  };

  const remove = (i: number) => {
    setUsed(used.filter((x) => x !== i));
    setDropped((d) => (d.includes(i) ? d : [...d, i]));
    setTyped((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !key.endsWith(`_${i}`))));
    hide(panelOf(i));
    markDirty();
  };

  // A pill whose panel is closed opens it. A pill whose panel is already open only brings that panel to the front.
  const openRow = (i: number) => {
    const id = panelOf(i);
    if (open.includes(id)) raisePanel(id);
    else {
      askReveal(id);
      show(id);
    }
  };

  // What you type in an open row shows in its pill at once.
  const onInput = (e: FormEvent<HTMLElement>) => {
    const target = e.target as HTMLInputElement | HTMLTextAreaElement;
    if (!target.name) return;
    const { name, value } = target;
    setTyped((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="rs">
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
              <div className="pl" data-on={open.includes(panelOf(i)) ? "" : undefined}>
                <button
                  type="button"
                  className="pl-main"
                  aria-expanded={open.includes(panelOf(i))}
                  onClick={() => openRow(i)}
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

      {/* One panel per row. Every row stays in the form, so it is sent on Save. A closed panel is only hidden. */}
      {used.map((i) => (
        <Movable
          key={i}
          panelId={panelOf(i)}
          domId={panelOf(i)}
          className="pn rs-pop"
          hidden={!open.includes(panelOf(i))}
          cascade={i}
        >
          <header className="pn-head" data-drag="">
            <div className="pn-head-l">
              <h4 className="pn-title">{`${noun} ${used.indexOf(i) + 1}`}</h4>
            </div>
            <div className="pn-head-r">
              <button type="button" className="pn-x" aria-label="Close panel" onClick={() => hide(panelOf(i))}>
                <AdminIcon name="close" />
              </button>
            </div>
          </header>
          <div className="pn-body">
            <div className="rs-editor" onInput={onInput}>
              {dropped.includes(i) ? (slots[i].blank ?? slots[i].fields) : slots[i].fields}
              <PanelBlock kind="danger" hint="It leaves the website when you press Save.">
                <button type="button" className="rs-remove" onClick={() => remove(i)}>
                  Remove this {noun.toLowerCase()}
                </button>
              </PanelBlock>
            </div>
          </div>
        </Movable>
      ))}

      {slots.map((slot, i) => (dropped.includes(i) ? <Fragment key={i}>{slot.removed}</Fragment> : null))}
    </div>
  );
}