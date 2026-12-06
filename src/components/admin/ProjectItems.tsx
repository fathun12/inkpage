import type { ReactNode } from "react";
import { DeleteBlock } from "@/components/admin/links/DeleteBlock";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { itemLimits, logoLabels } from "@/config/item-data";
import { resolvePage } from "@/config/site-content";
import { readProjectItem, type ProjectItem } from "@/lib/item-data";
import { downloadLogos, type BlockView } from "@/types/block";
import type { BarActions, ResultAction } from "@/types/form";
import type { VideoSignAction } from "@/types/media";
import { DownloadLogoInput } from "./DownloadLogoInput";
import { BlockTools } from "./items/BlockTools";
import { ItemWorkspace, type ItemRow } from "./items/ItemWorkspace";
import { ChildPanels } from "./panel/ChildPanels";
import { CheckField } from "./panel/CheckField";
import { fingerprint } from "./panel/fingerprint";
import { PanelBlock } from "./panel/PanelBlock";
import { PanelIdentity } from "./panel/PanelIdentity";
import { PanelForm } from "./panel/PanelForm";
import { SiteMediaInput } from "./SiteMediaInput";

type Actions = BarActions & { save: ResultAction };

type Props = {
  blocks: BlockView[];
  actions: Actions;
  sign: VideoSignAction;
  // Address of this tab, for the pills.
  base: string;
  // The ids of the open panels (from ?edit=). "page" is the title and text of the page.
  editIds: string[];
  adding: boolean;
  // The panel for the title and text of the Projects page (shown when the first pill is picked).
  textPanel: ReactNode;
};

const returnTo = "pages:projects";

type PanelProps = { item: ProjectItem | null; visible: boolean; actions: Actions; sign: VideoSignAction; base: string };

// The panel of a project. It only holds the Text and the Options. Download buttons, text links and media each
// have a panel of their own (opened by the pills), but they stay in this form, so one Save sends everything.
// The address fields are type="text" (not "url"): a closed panel with a wrong address would make the browser refuse
// the Save without a message. The server still checks them and shows the reason.
function ProjectPanel({ item, visible, actions, sign, base }: PanelProps) {
  const uid = item?.id ?? "new";
  const files = item?.files ?? [];
  return (
    <PanelForm
      resultAction={actions.save}
      doneHref={item ? undefined : base}
      resetKey={fingerprint([item, visible])}
      title={item?.title ?? "New project"}
      saveLabel={item ? "Save project" : "Add project"}
      closeHref={base}
      footer={
        item ? (
          <PanelBlock kind="danger" hint="Press and hold the button to delete this project.">
            <DeleteBlock action={actions.remove} id={item.id} fields={{ return_to: returnTo }} doneHref={base} />
          </PanelBlock>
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

      <ChildPanels
        label="Add to this project"
        items={[
          {
            id: "download",
            label: "Download button",
            title: "Download buttons",
            icon: "down",
            count: item?.downloads.length ?? 0,
            children: (
              <PanelBlock
                kind="link"
                hint={`Up to ${itemLimits.downloads}. A filled row becomes a button with the word Download and a logo. Leave a row empty to skip it.`}
              >
                {Array.from({ length: itemLimits.downloads }, (_, i) => {
                  const d = item?.downloads[i];
                  return (
                    <div key={i} className="flex flex-col gap-3">
                      <Field label={`Link ${i + 1}`} htmlFor={`p-dl-url-${uid}-${i}`}>
                        <Input
                          id={`p-dl-url-${uid}-${i}`}
                          name={`dl_url_${i}`}
                          type="text"
                          inputMode="url"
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
                      <Field
                        label="Own logo (optional)"
                        htmlFor={`p-dl-file-${uid}-${i}`}
                        hint={`PNG or WebP, up to ${itemLimits.logoKb} KB. It keeps its own colors and replaces the logo picked above.`}
                      >
                        <DownloadLogoInput index={i} id={`p-dl-file-${uid}-${i}`} current={d?.logoUrl ?? null} sign={sign} />
                      </Field>
                    </div>
                  );
                })}
              </PanelBlock>
            ),
          },
          {
            id: "links",
            label: "Text link",
            title: "Text links",
            icon: "link",
            count: item?.links.length ?? 0,
            children: (
              <PanelBlock kind="link" hint={`Up to ${itemLimits.links}. For example "Visit website". Shown as underlined text.`}>
                {Array.from({ length: itemLimits.links }, (_, i) => {
                  const l = item?.links[i];
                  return (
                    <div key={i} className="flex flex-col gap-3">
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
                          type="text"
                          inputMode="url"
                          placeholder="https://"
                          defaultValue={l?.url ?? ""}
                        />
                      </Field>
                    </div>
                  );
                })}
              </PanelBlock>
            ),
          },
          {
            id: "media",
            label: "Media",
            title: "Media",
            icon: "image",
            count: files.length,
            children: (
              <PanelBlock kind="media">
                <Field
                  label={`Photos, GIFs and videos (up to ${itemLimits.files})`}
                  htmlFor={`p-files-${uid}`}
                  hint="A file uploads as soon as you pick it, then press Save in the project panel. The label above each file says where it is used. Ratio is the frame shape: Portrait or Landscape. Credit shows small on the media."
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
            ),
          },
        ]}
      />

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

export function ProjectItems({ blocks, actions, sign, base, editIds, adding, textPanel }: Props) {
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

  // One panel for each id in the list (several can be open), then the panel of a new project.
  const panels: ReactNode[] = [];
  const shown: string[] = [];
  for (const id of editIds) {
    if (id === "page") {
      shown.push(id);
      panels.push(
        <PanelIdentity key="page" id="page">
          {textPanel}
        </PanelIdentity>,
      );
      continue;
    }
    const block = items.find((b) => b.id === id);
    if (!block) continue;
    shown.push(id);
    panels.push(
      <PanelIdentity key={`e-${block.id}`} id={block.id}>
        <ProjectPanel item={readProjectItem(block)} visible={block.is_visible} actions={actions} sign={sign} base={base} />
      </PanelIdentity>,
    );
  }
  if (adding) {
    panels.push(
      <PanelIdentity key="new" id="new">
        <ProjectPanel item={null} visible actions={actions} sign={sign} base={base} />
      </PanelIdentity>,
    );
  }

  return (
    <ItemWorkspace
      title="Projects"
      rows={rows}
      selectedIds={shown}
      pinned={{ id: "page", label: "Page title and text", meta: "The top of the Projects page" }}
      empty="No projects yet. Press Add to make the first one."
      panel={panels.length > 0 ? panels : null}
    />
  );
}