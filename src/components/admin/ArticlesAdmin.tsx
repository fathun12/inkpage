import type { ReactNode } from "react";
import { routes } from "@/config/site";
import { formatArticleDate } from "@/lib/article-doc";
import type { ArticleState, OwnArticleSummary } from "@/types/article";
import type { ActionResult } from "@/types/form";
import { PillLink } from "./panel/EditLinks";
import { EditSync } from "./panel/EditSync";
import { PanelFrame } from "./panel/PanelBlock";
import { AdminIcon } from "./shell/AdminIcon";
import { NewArticleButton } from "./write/NewArticleButton";

type Props = {
  articles: OwnArticleSummary[];
  username: string;
  create: () => Promise<ActionResult>;
  // The ids of the open editor panels (from ?edit=). Their pills are lit.
  selectedIds: string[];
  // The editor panels at the right. There can be several.
  panel: ReactNode;
};

const stateLabels: Record<ArticleState, string> = { draft: "Draft", scheduled: "Scheduled", live: "Live" };

export function ArticlesAdmin({ articles, username, create, selectedIds, panel }: Props) {
  return (
    <div className="pn-row" data-split={selectedIds.length > 0 ? "" : undefined}>
      <EditSync known={articles.map((a) => a.id)} />
      <PanelFrame title="Write" headRight={<NewArticleButton action={create} />}>
        {articles.length === 0 ? (
          <p className="font-mono text-sm text-ink-soft">No articles yet. Press Add.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {articles.map((article) => (
              <li key={article.id}>
                <div className="pl" data-on={selectedIds.includes(article.id) ? "" : undefined}>
                  <PillLink id={article.id} className="pl-main">
                    <span className="pl-thumb pl-thumb-empty grid place-items-center text-ink-soft">
                      <AdminIcon name="edit" />
                    </span>
                    <span className="pl-text">
                      <span className="pl-name">{article.title || "Untitled"}</span>
                      <span className="pl-meta">
                        {stateLabels[article.state]} · {article.reading_minutes} min read · edited{" "}
                        {formatArticleDate(article.updated_at)}
                      </span>
                    </span>
                  </PillLink>
                  {article.state === "live" && article.slug && (
                    <a
                      href={routes.article(username, article.slug)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pl-btn"
                      aria-label="View the article"
                      title="View the article"
                    >
                      <AdminIcon name="external" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
      {panel}
    </div>
  );
}