import type { ReactNode } from "react";
import { ChildPanels } from "./ChildPanels";
import { PanelBlock } from "./PanelBlock";

type Props = {
  // Names the panel on its screen (must differ from other MediaPanels of the same page).
  id: string;
  title?: string;
  // How many files are saved (the number on the pill).
  count: number;
  children: ReactNode;
};

// One pill that opens one media panel. The panel stays inside the form, so one Save sends the media too.
export function MediaPanel({ id, title = "Media", count, children }: Props) {
  return (
    <ChildPanels
      label={`Add ${title.toLowerCase()}`}
      items={[
        {
          id,
          label: title,
          title,
          icon: "image",
          count,
          children: <PanelBlock kind="media">{children}</PanelBlock>,
        },
      ]}
    />
  );
}