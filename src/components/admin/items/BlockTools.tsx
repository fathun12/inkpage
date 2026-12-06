import { ResultPillForm } from "@/components/admin/panel/PillForm";
import type { BlockView } from "@/types/block";
import type { BarActions } from "@/types/form";
import { Gap, swapOrder } from "./ItemWorkspace";

type Props = {
  block: BlockView;
  all: BlockView[];
  prev: BlockView | undefined;
  next: BlockView | undefined;
  actions: BarActions;
  returnTo: string;
};

// Up, down and hide of a Projects or Writing pill. They send the same fields as before; the result is a toast.
export function BlockTools({ block, all, prev, next, actions, returnTo }: Props) {
  return (
    <>
      {prev ? (
        <ResultPillForm
          action={actions.reorder}
          id={block.id}
          fields={{ order: swapOrder(all, block.id, prev.id), return_to: returnTo }}
          icon="up"
          label="Move up"
        />
      ) : (
        <Gap />
      )}
      {next ? (
        <ResultPillForm
          action={actions.reorder}
          id={block.id}
          fields={{ order: swapOrder(all, block.id, next.id), return_to: returnTo }}
          icon="down"
          label="Move down"
        />
      ) : (
        <Gap />
      )}
      <ResultPillForm
        action={actions.setFlag}
        id={block.id}
        fields={{ flag: "is_visible", value: String(!block.is_visible), return_to: returnTo }}
        icon={block.is_visible ? "eye" : "eye-off"}
        label={block.is_visible ? "Hide" : "Show"}
      />
    </>
  );
}