import { Fragment } from "react";
import { NewLink } from "@/components/admin/panel/EditLinks";
import { PanelBlock, PanelFrame } from "@/components/admin/panel/PanelBlock";
import { PanelForm } from "@/components/admin/panel/PanelForm";
import type { DirectDiscardAction, DirectSignAction } from "@/components/admin/DirectImageInput";
import { blockKinds, type BlockKind } from "@/config/block-kinds";
import { routes } from "@/config/site";
import type { BlockView } from "@/types/block";
import type { ResultAction } from "@/types/form";
import { BlockFields } from "./BlockFields";
import { DeleteBlock } from "./DeleteBlock";

type Actions = {
  create: ResultAction;
  update: ResultAction;
  remove: ResultAction;
  sign: DirectSignAction;
  discard?: DirectDiscardAction;
};

// A short fingerprint of what is saved in a block. When it changes (after a good Save) the inputs are made
// again with the saved values, and a file picked before is gone. While it stays the same, what you typed stays.
function revOf(block: BlockView): string {
  const text = JSON.stringify([
    block.title,
    block.url,
    block.body,
    block.image_url,
    block.page,
    block.publish_at,
    block.expire_at,
    block.data,
  ]);
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return (hash >>> 0).toString(36);
}

// The panel at the right that opens when you pick a pill. One Save, in its header. The result is a toast.
export function EditPanel({ block, gifFree, actions }: { block: BlockView; gifFree: boolean; actions: Actions }) {
  return (
    <PanelForm
      resultAction={actions.update}
      title={block.title}
      saveLabel="Save changes"
      closeHref={routes.links}
      footer={
        <PanelBlock kind="danger" hint="Press and hold the button to delete this block.">
          <DeleteBlock action={actions.remove} id={block.id} doneHref={routes.links} />
        </PanelBlock>
      }
    >
      <Fragment key={revOf(block)}>
        <input type="hidden" name="id" value={block.id} />
        <input type="hidden" name="type" value={block.type} />
        <BlockFields type={block.type} block={block} gifFree={gifFree} sign={actions.sign} discard={actions.discard} />
      </Fragment>
    </PanelForm>
  );
}

// The panel for a new block of the chosen kind. After a good Add it closes and the new pill shows.
export function NewPanel({ kind, gifFree, actions }: { kind: BlockKind; gifFree: boolean; actions: Actions }) {
  return (
    <PanelForm
      resultAction={actions.create}
      doneHref={routes.links}
      title={`New ${kind.label.toLowerCase()}`}
      saveLabel={`Add ${kind.label.toLowerCase()}`}
      closeHref={routes.links}
    >
      <input type="hidden" name="type" value={kind.type} />
      <BlockFields type={kind.type} block={null} gifFree={gifFree} sign={actions.sign} discard={actions.discard} />
    </PanelForm>
  );
}

// Step one of adding: pick what kind of block.
export function KindPicker() {
  return (
    <PanelFrame title="Add to Links" closeId="new" panelId="child" domId="pn-new">
      <ul className="pl-kinds">
        {blockKinds.map((k) => (
          <li key={k.type}>
            <NewLink value={k.type} className="pl-kind">
              <span className="pl-kind-name">{k.label}</span>
              <span className="pl-kind-hint">{k.hint}</span>
            </NewLink>
          </li>
        ))}
      </ul>
    </PanelFrame>
  );
}