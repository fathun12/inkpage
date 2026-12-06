import type { ReactNode } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { itemLimits, logoLabels } from "@/config/item-data";
import { resolvePage } from "@/config/site-content";
import { readProjectItem, type ProjectItem } from "@/lib/item-data";
import { downloadLogos, type BlockView } from "@/types/block";
import type { FormAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import { DownloadLogoInput } from "./DownloadLogoInput";
import { BlockTools } from "./items/BlockTools";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import type { BarActions } from "./ItemParts";
import { CheckField } from "./panel/CheckField";
import { DangerBlock } from "./panel/DangerBlock";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelForm } from "./panel/PanelForm";
import { SiteMediaInput } from "./SiteMediaInput";

type Actions = BarActions & { save: FormAction };

type Props = {
  blocks: BlockView[];
  actions: Actions;
  sign: VideoSignAction;
  // Address of this tab, for the pills.
  base: string;
  editId: string | null;
  adding: boolean;
  stamp: string;
  // The panel for the title and text of the Projects page (shown when the first pill is picked).
  textPanel: ReactNode;
};

const returnTo = "pages:projects";

type PanelProps = { item: ProjectItem | null; visible: boolean; actions: Actions; sign: VideoSignAction; base: string };

// One panel for adding and for editing a project. Levels: Text, Link, Media, Options.
function ProjectPanel({ item, visible, actions, sign, base }: PanelProps) {
  const uid = item?.id ?? "new";
  const files = item?.files ?? [];
  return (
    <PanelForm
      action={actions.save}
      title={item?.title ?? "New project"}
      saveLabel={item ? "Save project" : "Add project"}
      closeHref={base}
      footer={
        item ? (
          <DangerBlock
            action={actions.remove}
            fields={{ id: item.id, return_to: returnTo }}
            summary="Delete this project"
            button="Confirm delete"
          />
        ) : undefined
      }
    >
      {item && <input type="hidden" name="id" value={item.id} />}

      <PanelBlock kind="text">
        <Field label="Title" htmlFor={`p-title-${uid}`}>
          <Input id={`p-title-${uid}`} name="title" defaultValue={item?.title ?? ""} required maxLength={80} />
        </Field>
        <Field label="Description" htmlFor={`p-body-${uid}`} hint="Optional. Up to 500 characters.">
          <Textarea id={`p-body-${uid}`} name="body" defaultValue={item?.body ?? ""} rows={4} maxLength={500} />
        </Field>
      </PanelBlock>

      <PanelBlock
        kind="link"
        hint={`Download buttons, up to ${itemLimits.downloads}. A filled row becomes a button with the word Download and a logo. Leave a row empty to skip it.`}
      >
        {Array.from({ length: itemLimits.downloads }, (_, i) => {
          const d = item?.downloads[i];
          return (
            <div key={i} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
              <Field label={`Link ${i + 1}`} htmlFor={`p-dl-url-${uid}-${i}`}>
                <Input
                  id={`p-dl-url-${uid}-${i}`}
                  name={`dl_url_${i}`}
                  type="url"
                  placeholder="https://"
                  defaultValue={d?.url ?? ""}
                />
              </Field>
              <Field label="Logo" htmlFor={`p-dl-logo-${uid}-${i}`}>
                <Select id={`p-dl-logo-${uid}-${i}`} name={`dl_logo_${i}`} defaultValue={d?.logo ?? "auto"}>
                  <option value="auto">Automatic (from the link)</option>
                  {downloadLogos.map((l) => (
                    <option key={l} value={l}>
                      {logoLabels[l]}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="sm:col-span-2">
                <Field
                  label="Own logo (optional)"
                  htmlFor={`p-dl-file-${uid}-${i}`}
                  hint={`PNG or WebP, up to ${itemLimits.logoKb} KB. It keeps its own colors and replaces the logo picked above.`}
                >
                  <DownloadLogoInput index={i} id={`p-dl-file-${uid}-${i}`} current={d?.logoUrl ?? null} sign={sign} />
                </Field>
              </div>
            </div>
          );
        })}
      </PanelBlock>

      <PanelBlock kind="link" hint={`Text links, up to ${itemLimits.links}. For example "Visit website". Shown as underlined text.`}>
        {Array.from({ length: itemLimits.links }, (_, i) => {
          const l = item?.links[i];
          return (
            <div key={i} className="grid gap-3 sm:grid-cols-2">
              <Field label={`Label ${i + 1}`} htmlFor={`p-ln-label-${uid}-${i}`}>
                <Input
                  id={`p-ln-label-${uid}-${i}`}
                  name={`ln_label_${i}`}
                  defaultValue={l?.label ?? ""}
                  maxLength={itemLimits.label}
                />
              </Field>
              <Field label="Link" htmlFor={`p-ln-url-${uid}-${i}`}>
                <Input
                  id={`p-ln-url-${uid}-${i}`}
                  name={`ln_url_${i}`}
                  type="url"
                  placeholder="https://"
                  defaultValue={l?.url ?? ""}
                />
              </Field>
            </div>
          );
        })}
      </PanelBlock>

      <PanelBlock kind="media">
        <Field
          label={`Photos, GIFs and videos (up to ${itemLimits.files})`}
          htmlFor={`p-files-${uid}`}
          hint="A file uploads as soon as you pick it, then press Save at the top. The label above each file says where it is used. Ratio is the frame shape: Portrait or Landscape. Credit shows small on the media."
        >
          <SiteMediaInput
            slot="files"
            inputId={`p-files-${uid}`}
            current={files.map((f) => f.url)}
            files={files}
            stackUrl={item?.stackMedia ?? null}
            max={itemLimits.files}
            sign={sign}
            credits={{}}
          />
        </Field>
      </PanelBlock>

      <PanelBlock kind="options">
        <CheckField name="visible" label="Visible" hint="Untick to hide it everywhere." checked={visible} />
        <CheckField
          name="home"
          label="Also show on Home"
          hint="A card in the Projects section of Home (two media at most)."
          checked={item?.home ?? false}
        />
        <CheckField
          name="showcase"
          label="Show as Showcase"
          hint={`The detailed section on Home (up to ${itemLimits.homeShowcase} items).`}
          checked={item?.showcase ?? false}
        />
      </PanelBlock>
    </PanelForm>
  );
}

export function ProjectItems({ blocks, actions, sign, base, editId, adding, stamp, textPanel }: Props) {
  const items = blocks.filter(
    (b) => (b.type === "project" || b.type === "link") && resolvePage(b.page) === "projects",
  );

  const rows: ItemRow[] = items.map((block, index) => {
    const item = readProjectItem(block);
    const first = item.files[0];
    const badges = [
      block.is_visible ? "Live" : "Hidden",
      ...(item.home ? ["On Home"] : []),
      ...(item.showcase ? ["Showcase"] : []),
    ];
    return {
      id: block.id,
      title: block.title,
      meta: badges.join(" · "),
      thumb: first ? { src: first.url, kind: first.kind } : null,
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
      <ProjectPanel
        key={`e-${editing.id}-${stamp}`}
        item={readProjectItem(editing)}
        visible={editing.is_visible}
        actions={actions}
        sign={sign}
        base={base}
      />
    );
  } else if (adding) {
    panel = <ProjectPanel key={`n-${stamp}`} item={null} visible actions={actions} sign={sign} base={base} />;
  }

  return (
    <ItemWorkspace
      title="Projects"
      base={base}
      rows={rows}
      selectedId={editId === "page" ? "page" : (editing?.id ?? null)}
      pinned={{ id: "page", label: "Page title and text", meta: "The top of the Projects page" }}
      empty="No projects yet. Press Add to make the first one."
      panel={panel}
    />
  );
}