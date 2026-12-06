import type { Metadata } from "next";
import Link from "next/link";
import { EditPanel, KindPicker, NewPanel } from "@/components/admin/links/BlockPanel";
import { BlockPills } from "@/components/admin/links/BlockPills";
import { PanelFrame } from "@/components/admin/panel/PanelBlock";
import { AdminIcon } from "@/components/admin/shell/AdminIcon";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { resolveBlockKind } from "@/config/block-kinds";
import { mediaConfig } from "@/config/media";
import { routes } from "@/config/site";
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
import { signDirectUploadAction } from "@/features/media/direct-actions";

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

  const editing = edit ? (blocks.find((b) => b.id === edit) ?? null) : null;
  const adding = !editing && addRaw !== undefined;
  const kind = adding ? resolveBlockKind(addRaw) : null;
  const panelActions = {
    create: createBlockResult,
    update: updateBlockResult,
    remove: deleteBlockResult,
    sign: signDirectUploadAction,
  };

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice key={t} tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice key={t} tone="ok">{savedText(saved)}</FlashNotice>}

      <div className="pn-row" data-split={editing || adding ? "" : undefined}>
        <PanelFrame
          title="Links"
          headRight={
            <Link href={`${routes.links}?new`} className="pl-add">
              <AdminIcon name="plus" className="size-3.5" />
              Add
            </Link>
          }
        >
          <BlockPills
            blocks={blocks}
            selectedId={editing?.id ?? null}
            actions={{ setFlag: setBlockFlagResult, reorder: reorderBlocksResult }}
          />
        </PanelFrame>

        {editing && <EditPanel key={`edit-${editing.id}`} block={editing} gifFree={gifFree} actions={panelActions} />}
        {adding && kind && <NewPanel key={`new-${kind.type}`} kind={kind} gifFree={gifFree} actions={panelActions} />}
        {adding && !kind && <KindPicker />}
      </div>
    </div>
  );
}