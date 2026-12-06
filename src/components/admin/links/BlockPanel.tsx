import { PanelBlock, PanelFrame } from "@/components/admin/panel/PanelBlock";
import { PanelForm } from "@/components/admin/panel/PanelForm";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { blockKinds, type BlockKind } from "@/config/block-kinds";
import { routes } from "@/config/site";
import type { BlockView } from "@/types/block";
import type { FormAction } from "@/types/form";
import Link from "next/link";
import { BlockFields } from "./BlockFields";

type Actions = { create: FormAction; update: FormAction; remove: FormAction };

// The panel at the right that opens when you pick a pill. One Save, in its header.
export function EditPanel({ block, gifFree, actions }: { block: BlockView; gifFree: boolean; actions: Actions }) {
  return (
    <PanelForm
      action={actions.update}
      title={block.title}
      saveLabel="Save changes"
      closeHref={routes.links}
      footer={
        <PanelBlock kind="danger">
          <details>
            <summary className="cursor-pointer list-none text-sm">Delete this block</summary>
            <form action={actions.remove} className="mt-3">
              <input type="hidden" name="id" value={block.id} />
              <SubmitButton size="sm" variant="danger">
                Confirm delete
              </SubmitButton>
            </form>
          </details>
        </PanelBlock>
      }
    >
      <input type="hidden" name="id" value={block.id} />
      <input type="hidden" name="type" value={block.type} />
      <BlockFields type={block.type} block={block} gifFree={gifFree} />
    </PanelForm>
  );
}

// The panel for a new block of the chosen kind.
export function NewPanel({ kind, gifFree, actions }: { kind: BlockKind; gifFree: boolean; actions: Actions }) {
  return (
    <PanelForm
      action={actions.create}
      title={`New ${kind.label.toLowerCase()}`}
      saveLabel={`Add ${kind.label.toLowerCase()}`}
      closeHref={routes.links}
    >
      <input type="hidden" name="type" value={kind.type} />
      <BlockFields type={kind.type} block={null} gifFree={gifFree} />
    </PanelForm>
  );
}

// Step one of adding: pick what kind of block.
export function KindPicker() {
  return (
    <PanelFrame title="Add to Links" closeHref={routes.links} panelId="child">
      <ul className="pl-kinds">
        {blockKinds.map((k) => (
          <li key={k.type}>
            <Link href={`${routes.links}?new=${k.type}`} className="pl-kind">
              <span className="pl-kind-name">{k.label}</span>
              <span className="pl-kind-hint">{k.hint}</span>
            </Link>
          </li>
        ))}
      </ul>
    </PanelFrame>
  );
}