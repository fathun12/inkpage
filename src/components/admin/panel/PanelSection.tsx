"use client";

import "@/styles/admin-panel.css";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { isSectionTab, resolveSection, sectionIdOf } from "@/config/admin-sections";
import { resolveTab } from "@/config/item-data";

type Props = { title: string; hint?: string; open?: boolean; children: ReactNode };

// One Section of a Pages form. On the Home tab and on the Shop page tab only the Section picked in the menu (?s=) is shown.
// The others stay in the form, hidden, so they are still sent when you press Save and nothing is lost.
export function PanelSection({ title, hint, children }: Props) {
  const params = useSearchParams();
  const tab = resolveTab(params.get("tab"));
  const key = isSectionTab(tab) ? tab : null;
  const id = key ? sectionIdOf(key, title) : null;
  const hidden = key !== null && id !== null && id !== resolveSection(key, params.get("s"));

  return (
    <section className="pb" data-kind="section" hidden={hidden}>
      <header className="flex flex-col gap-1">
        <h3 className="pb-sec-title">{title}</h3>
        {hint && <p className="pb-hint">{hint}</p>}
      </header>
      <div className="pb-fields">{children}</div>
    </section>
  );
}