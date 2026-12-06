import { Field, Input, Textarea } from "@/components/ui/Field";
import { seriesLimits } from "@/config/article";
import { DeleteBlock } from "@/components/admin/links/DeleteBlock";
import type { ResultAction } from "@/types/form";
import type { OwnSeries } from "@/types/series";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";

type Item = OwnSeries & { update: ResultAction; remove: ResultAction };
type Props = { items: Item[]; create: ResultAction; base: string; editId: string | null; adding: boolean };

export function SeriesAdmin({ items, create, base, editId, adding }: Props) {
  const rows: ItemRow[] = items.map((s) => ({
    id: s.id,
    title: s.title,
    meta: `${s.articleCount} ${s.articleCount === 1 ? "article" : "articles"} · /series/${s.slug}`,
    thumb: null,
  }));

  const editing = editId ? (items.find((s) => s.id === editId) ?? null) : null;

  const panel = editing ? (
    <PanelForm
      key={`e-${editing.id}`}
      resultAction={editing.update}
      resetKey={fingerprint([editing.title, editing.slug, editing.description])}
      title={editing.title}
      saveLabel="Save"
      closeHref={base}
      footer={
        <PanelBlock
          kind="danger"
          hint="Press and hold the button to delete this series. The articles are kept. They only leave the series."
        >
          <DeleteBlock action={editing.remove} id={editing.id} doneHref={base} />
        </PanelBlock>
      }
    >
      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`series-title-${editing.id}`}>
          <Input id={`series-title-${editing.id}`} name="title" defaultValue={editing.title} maxLength={seriesLimits.title} required />
        </Field>
        <Field label="Description" htmlFor={`series-description-${editing.id}`} hint="Optional.">
          <Textarea
            id={`series-description-${editing.id}`}
            name="description"
            defaultValue={editing.description ?? ""}
            rows={3}
            maxLength={seriesLimits.description}
          />
        </Field>
      </PanelBlock>
      <PanelBlock kind="link" hint="The address of the series page.">
        <Field
          label="Address"
          htmlFor={`series-slug-${editing.id}`}
          hint="Letters, numbers and hyphens. Changing it breaks links that were already shared."
        >
          <Input id={`series-slug-${editing.id}`} name="slug" defaultValue={editing.slug} maxLength={80} required />
        </Field>
      </PanelBlock>
    </PanelForm>
  ) : adding ? (
    <PanelForm
      key="new"
      resultAction={create}
      doneHref={base}
      title="New series"
      saveLabel="Create series"
      closeHref={base}
    >
      <PanelBlock kind="text">
        <Field label="Title" htmlFor="new-series-title" hint="The big theme. The address is made from it.">
          <Input id="new-series-title" name="title" maxLength={seriesLimits.title} required />
        </Field>
        <Field label="Description" htmlFor="new-series-description" hint="Optional. Up to 400 characters.">
          <Textarea id="new-series-description" name="description" rows={3} maxLength={seriesLimits.description} />
        </Field>
      </PanelBlock>
    </PanelForm>
  ) : null;

  return (
    <ItemWorkspace
      title="Series"
      base={base}
      rows={rows}
      selectedId={editing?.id ?? null}
      above={
        <p className="pb-hint">
          A series groups articles about one big theme into numbered parts. Put an article in a series from its Publish
          (or Details) panel in the editor.
        </p>
      }
      empty="No series yet."
      panel={panel}
    />
  );
}