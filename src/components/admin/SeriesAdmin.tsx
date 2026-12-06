import type { ReactNode } from "react";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { seriesLimits } from "@/config/article";
import { DeleteBlock } from "@/components/admin/links/DeleteBlock";
import type { ResultAction } from "@/types/form";
import type { OwnSeries } from "@/types/series";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";
import { PanelIdentity } from "./panel/PanelIdentity";

type Item = OwnSeries & { update: ResultAction; remove: ResultAction };
type Props = {
  items: Item[];
  create: ResultAction;
  base: string;
  // The ids of the open panels (from ?edit=).
  editIds: string[];
  adding: boolean;
};

function SeriesPanel({ item, base }: { item: Item; base: string }) {
  return (
    <PanelForm
      resultAction={item.update}
      resetKey={fingerprint([item.title, item.slug, item.description])}
      title={item.title}
      saveLabel="Save"
      closeHref={base}
      footer={
        <PanelBlock
          kind="danger"
          hint="Press and hold the button to delete this series. The articles are kept. They only leave the series."
        >
          <DeleteBlock action={item.remove} id={item.id} doneHref={base} />
        </PanelBlock>
      }
    >
      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`series-title-${item.id}`}>
          <Input id={`series-title-${item.id}`} name="title" defaultValue={item.title} maxLength={seriesLimits.title} required />
        </Field>
        <Field label="Description" htmlFor={`series-description-${item.id}`} hint="Optional.">
          <Textarea
            id={`series-description-${item.id}`}
            name="description"
            defaultValue={item.description ?? ""}
            rows={3}
            maxLength={seriesLimits.description}
          />
        </Field>
      </PanelBlock>
      <PanelBlock kind="link" hint="The address of the series page.">
        <Field
          label="Address"
          htmlFor={`series-slug-${item.id}`}
          hint="Letters, numbers and hyphens. Changing it breaks links that were already shared."
        >
          <Input id={`series-slug-${item.id}`} name="slug" defaultValue={item.slug} maxLength={80} required />
        </Field>
      </PanelBlock>
    </PanelForm>
  );
}

function NewSeriesPanel({ create, base }: { create: ResultAction; base: string }) {
  return (
    <PanelForm resultAction={create} doneHref={base} title="New series" saveLabel="Create series" closeHref={base}>
      <PanelBlock kind="text">
        <Field label="Title" htmlFor="new-series-title" hint="The big theme. The address is made from it.">
          <Input id="new-series-title" name="title" maxLength={seriesLimits.title} required />
        </Field>
        <Field label="Description" htmlFor="new-series-description" hint="Optional. Up to 400 characters.">
          <Textarea id="new-series-description" name="description" rows={3} maxLength={seriesLimits.description} />
        </Field>
      </PanelBlock>
    </PanelForm>
  );
}

export function SeriesAdmin({ items, create, base, editIds, adding }: Props) {
  const rows: ItemRow[] = items.map((s) => ({
    id: s.id,
    title: s.title,
    meta: `${s.articleCount} ${s.articleCount === 1 ? "article" : "articles"} · /series/${s.slug}`,
    thumb: null,
  }));

  // One panel for each id in the list (several can be open), then the panel of a new series.
  const open = editIds.flatMap((id) => items.find((s) => s.id === id) ?? []);
  const panels: ReactNode[] = open.map((item) => (
    <PanelIdentity key={`e-${item.id}`} id={item.id}>
      <SeriesPanel item={item} base={base} />
    </PanelIdentity>
  ));
  if (adding) {
    panels.push(
      <PanelIdentity key="new" id="new">
        <NewSeriesPanel create={create} base={base} />
      </PanelIdentity>,
    );
  }

  return (
    <ItemWorkspace
      title="Series"
      rows={rows}
      selectedIds={open.map((s) => s.id)}
      above={
        <p className="pb-hint">
          A series groups articles about one big theme into numbered parts. Put an article in a series from its Publish
          (or Details) panel in the editor.
        </p>
      }
      empty="No series yet."
      panel={panels.length > 0 ? panels : null}
    />
  );
}