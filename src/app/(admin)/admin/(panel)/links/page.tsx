import type { Metadata } from "next";
import { EditPanel, KindPicker, NewPanel } from "@/components/admin/links/BlockPanel";
import { BlockPills } from "@/components/admin/links/BlockPills";
import { NewLink } from "@/components/admin/panel/EditLinks";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { EditSync } from "@/components/admin/panel/EditSync";
import { PanelFrame } from "@/components/admin/panel/PanelBlock";
import { PanelIdentity } from "@/components/admin/panel/PanelIdentity";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { resolveBlockKind } from "@/config/block-kinds";
import { mediaConfig } from "@/config/media";
import { savedText } from "@/lib/flash";
import { requireUser } from "@/features/auth/queries";
import {
  createBlockResult,
  deleteBlockResult,
  reorderBlocksResult,
  setBlockFlagResult,
  updateBlockResult,
} from "@/features/blocks/actions";
import { getOwnBlocks } from "@/features/blocks/queries";
import { discardDirectUploadAction, signDirectUploadAction } from "@/features/media/direct-actions";

export const metadata: Metadata = { title: "Links" };

type Props = {
  searchParams: Promise<{ error?: string; saved?: string; t?: string; edit?: string; new?: string }>;
};

export default async function LinksPage({ searchParams }: Props) {
  const { error, saved, t, edit, new: addRaw } = await searchParams;
  const user = await requireUser();
  const blocks = await getOwnBlocks(user.id);
  const gifCount = blocks.filter((b) => b.data.media?.kind === "gif").length;
  const gifFree = gifCount < mediaConfig.cardMedia.maxAnimatedPerPage;

  // Several panels can be open: one for each id in ?edit=, and one for a new block (?new=).
  const editing = parseEditIds(edit).flatMap((id) => blocks.find((b) => b.id === id) ?? []);
  const adding = addRaw !== undefined;
  const kind = adding ? resolveBlockKind(addRaw) : null;
  const panelActions = {
    create: createBlockResult,
    update: updateBlockResult,
    remove: deleteBlockResult,
    sign: signDirectUploadAction,
    discard: discardDirectUploadAction,
  };

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice key={t} tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice key={t} tone="ok">{savedText(saved)}</FlashNotice>}

      <div className="pn-row" data-split={editing.length > 0 || adding ? "" : undefined}>
        <EditSync known={blocks.map((b) => b.id)} />
        <PanelFrame
          title="Links"
          headRight={
            <NewLink value="" className="pl-add">
              <AdminIcon name="plus" className="size-3.5" />
              Add
            </NewLink>
          }
        >
          <BlockPills
            blocks={blocks}
            selectedIds={editing.map((b) => b.id)}
            actions={{ setFlag: setBlockFlagResult, reorder: reorderBlocksResult }}
          />
        </PanelFrame>

        {editing.map((block) => (
          <PanelIdentity key={`edit-${block.id}`} id={block.id}>
            <EditPanel block={block} gifFree={gifFree} actions={panelActions} />
          </PanelIdentity>
        ))}
        {adding && kind && (
          <PanelIdentity key={`new-${kind.type}`} id="new">
            <NewPanel kind={kind} gifFree={gifFree} actions={panelActions} />
          </PanelIdentity>
        )}
        {adding && !kind && <KindPicker />}
      </div>
    </div>
  );
}