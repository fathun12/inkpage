"use client";

import "@/styles/admin-children.css";
import type { ComponentProps } from "react";
import { Movable } from "@/components/admin/panel/Movable";
import { ArticleEditor } from "./ArticleEditor";

type Props = Omit<ComponentProps<typeof ArticleEditor>, "panel" | "articleId"> & { articleId: string };

// The article editor as a panel of the workspace (draggable by its header). Each article has its own panel,
// its own place and its own publish panel.
export function ArticlePanel({ articleId, ...props }: Props) {
  return (
    <Movable panelId={`write-${articleId}`} domId={`pn-${articleId}`} className="pn pn-write">
      <ArticleEditor {...props} articleId={articleId} panel />
    </Movable>
  );
}