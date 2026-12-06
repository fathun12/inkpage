"use client";

import "@/styles/admin-children.css";
import type { ComponentProps } from "react";
import { Movable } from "@/components/admin/panel/Movable";
import { ArticleEditor } from "./ArticleEditor";

// The article editor as a panel of the workspace (draggable by its header). The publish settings open as a child panel.
export function ArticlePanel(props: Omit<ComponentProps<typeof ArticleEditor>, "panel">) {
  return (
    <Movable panelId="write" className="pn pn-write">
      <ArticleEditor {...props} panel />
    </Movable>
  );
}