import Link from "next/link";
import { ResultPillForm } from "@/components/admin/panel/PillForm";
import { SortableList } from "@/components/admin/SortableList";
import { Img } from "@/components/ui/Img";
import { kindLabel } from "@/config/block-kinds";
import { routes } from "@/config/site";
import { blockPageLabels, resolvePage } from "@/config/site-content";
import type { BlockStatus, BlockView } from "@/types/block";
import type { ResultAction } from "@/types/form";

type Props = {
  blocks: BlockView[];
  selectedId: string | null;
  actions: { setFlag: ResultAction; reorder: ResultAction };
};

const statusLabel: Record<BlockStatus, string> = {
  live: "Live",
  hidden: "Hidden",
  scheduled: "Scheduled",
  expired: "Expired",
};

// The compact list of the main panel: one pill per block. Drag to reorder, eye to hide, pin to pin.
export function BlockPills({ blocks, selectedId, actions }: Props) {
  if (blocks.length === 0) {
    return <p className="font-mono text-sm text-ink-soft">No blocks yet. Press Add to make the first one.</p>;
  }

  const items = blocks.map((block) => {
    const selected = block.id === selectedId;
    const thumb = block.image_url ?? block.data.images?.[0] ?? null;
    const showsPage = block.type === "link" || block.type === "project" || block.type === "header";
    const meta = [
      kindLabel(block.type),
      ...(showsPage ? [blockPageLabels[resolvePage(block.page)]] : []),
      statusLabel[block.status],
      ...(block.is_pinned ? ["Pinned"] : []),
    ].join(" · ");

    return {
      id: block.id,
      node: (
        <div className="pl" data-on={selected ? "" : undefined}>
          <Link href={`${routes.links}?edit=${block.id}`} className="pl-main" aria-current={selected ? "true" : undefined}>
            {thumb ? (
              <Img src={thumb} className="pl-thumb" />
            ) : (
              <span className="pl-thumb pl-thumb-empty" aria-hidden="true" />
            )}
            <span className="pl-text">
              <span className="pl-name">{block.title}</span>
              <span className="pl-meta">{meta}</span>
            </span>
          </Link>
          <div className="pl-tools">
            <ResultPillForm
              action={actions.setFlag}
              id={block.id}
              fields={{ flag: "is_visible", value: String(!block.is_visible) }}
              icon={block.is_visible ? "eye" : "eye-off"}
              label={block.is_visible ? "Hide" : "Show"}
            />
            <ResultPillForm
              action={actions.setFlag}
              id={block.id}
              fields={{ flag: "is_pinned", value: String(!block.is_pinned) }}
              icon="pin"
              label={block.is_pinned ? "Unpin" : "Pin"}
              on={block.is_pinned}
            />
          </div>
        </div>
      ),
    };
  });

  // The key resets the list whenever the saved order changes.
  return <SortableList key={blocks.map((b) => b.id).join(",")} items={items} onReorder={actions.reorder} />;
}