import type { ReactNode } from "react";
import { DeleteBlock } from "@/components/admin/links/DeleteBlock";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { resolvePage } from "@/config/site-content";
import { readWritingItem, type WritingItem } from "@/lib/item-data";
import { mediaKind } from "@/lib/site-view";
import type { BlockView } from "@/types/block";
import type { BarActions, ResultAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import { BlockTools } from "./items/BlockTools";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { CheckField } from "./panel/CheckField";
import { ChildPanels } from "./panel/ChildPanels";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";
import { SiteMediaInput } from "./SiteMediaInput";

type Actions = BarActions & { save: ResultAction };

type Props = {
  blocks: BlockView[];
  actions: Actions;
  sign: VideoSignAction;
  base: string;
  editId: string | null;
  adding: boolean;
  // The panel for the title and text of the Writing page (shown when the first pill is picked).
  textPanel: ReactNode;
};

const returnTo = "pages:writing";

type PanelProps = { item: WritingItem | null; visible: boolean; actions: Actions; sign: VideoSignAction; base: string };

function WritingPanel({ item, visible, actions, sign, base }: PanelProps) {
  const uid = item?.id ?? "new";
  return (
    <PanelForm
      resultAction={actions.save}
      doneHref={item ? undefined : base}
      resetKey={fingerprint([item, visible])}
      title={item?.title ?? "New writing"}
      saveLabel={item ? "Save item" : "Add item"}
      closeHref={base}
      footer={
        item ? (
          <PanelBlock kind="danger" hint="Press and hold the button to delete this item.">
            <DeleteBlock action={actions.remove} id={item.id} fields={{ return_to: returnTo }} doneHref={base} />
          </PanelBlock>
        ) : undefined
      }
    >
      {item && <input type="hidden" name="id" value={item.id} />}

      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`w-title-${uid}`}>
          <Input id={`w-title-${uid}`} name="title" defaultValue={item?.title ?? ""} required maxLength={300} />
        </Field>
        <Field label="Short text" htmlFor={`w-body-${uid}`} hint="Optional. Up to 500 characters.">
          <Textarea id={`w-body-${uid}`} name="body" defaultValue={item?.body ?? ""} rows={3} maxLength={500} />
        </Field>
      </PanelBlock>

      <PanelBlock kind="link">
        <Field label="Link" htmlFor={`w-url-${uid}`} hint="The article. A click opens it (Blogspot, Medium, skrib.my.id ...).">
          <Input id={`w-url-${uid}`} name="url" type="url" placeholder="https://" defaultValue={item?.url ?? ""} required />
        </Field>
      </PanelBlock>

      <ChildPanels
        label="Add to this item"
        items={[
          {
            id: "media",
            label: "Media",
            title: "Media",
            icon: "image",
            count: item?.uploaded ? 1 : 0,
            children: (
              <PanelBlock kind="media">
                <Field
                  label="Image"
                  htmlFor={`w-image-${uid}`}
                  hint="Optional. Uploads as soon as you pick it, then press Save in the item panel. Picking a new one replaces the old one."
                >
                  <SiteMediaInput
                    slot="wimg"
                    inputId={`w-image-${uid}`}
                    current={item?.uploaded ? [item.uploaded] : []}
                    max={1}
                    sign={sign}
                    credits={{}}
                  />
                </Field>
                {item && (
                  <CheckField
                    name="refresh_og"
                    label="Refresh image from the link"
                    hint="Used only when no image is uploaded. Medium often blocks this: then upload an image yourself."
                  />
                )}
              </PanelBlock>
            ),
          },
        ]}
      />

      <PanelBlock kind="options">
        <CheckField
          name="journal"
          label="Journal article"
          hint="Also shown in the Journal slider at the top of the Articles and Writing pages."
          checked={item?.journal ?? false}
        />
        <CheckField name="home" label="Also show on Home (the sliding cards)" checked={item?.home ?? false} />
        <CheckField name="visible" label="Visible" checked={visible} />
      </PanelBlock>
    </PanelForm>
  );
}

export function WritingItems({ blocks, actions, sign, base, editId, adding, textPanel }: Props) {
  const items = blocks.filter(
    (b) => (b.type === "project" || b.type === "link") && resolvePage(b.page) === "writing",
  );

  const rows: ItemRow[] = items.map((block, index) => {
    const item = readWritingItem(block);
    const badges = [
      block.is_visible ? "Live" : "Hidden",
      ...(item.source ? [item.source] : []),
      ...(item.journal ? ["Journal"] : []),
      ...(item.home ? ["On Home"] : []),
    ];
    return {
      id: block.id,
      title: block.title,
      meta: badges.join(" · "),
      thumb: item.image ? { src: item.image, kind: mediaKind(item.image) } : null,
      tools: (
        <BlockTools
          block={block}
          all={blocks}
          prev={items[index - 1]}
          next={items[index + 1]}
          actions={actions}
          returnTo={returnTo}
        />
      ),
    };
  });

  const editing = editId && editId !== "page" ? (items.find((b) => b.id === editId) ?? null) : null;
  let panel: ReactNode = null;
  if (editId === "page") panel = textPanel;
  else if (editing) {
    panel = (
      <WritingPanel
        key={`e-${editing.id}`}
        item={readWritingItem(editing)}
        visible={editing.is_visible}
        actions={actions}
        sign={sign}
        base={base}
      />
    );
  } else if (adding) {
    panel = <WritingPanel key="new" item={null} visible actions={actions} sign={sign} base={base} />;
  }

  return (
    <ItemWorkspace
      title="Writing"
      base={base}
      rows={rows}
      selectedId={editId === "page" ? "page" : (editing?.id ?? null)}
      pinned={{ id: "page", label: "Page title and text", meta: "The top of the Writing page" }}
      empty="No writing yet. Press Add to make the first one."
      panel={panel}
    />
  );
}