import Link from "next/link";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { routes } from "@/config/site";
import { formatArticleDate } from "@/lib/article-doc";
import type { ArticleState, OwnArticleSummary } from "@/types/article";
import type { FormAction } from "@/types/form";
import { PanelFrame } from "./panel/PanelBlock";
import { AdminIcon } from "./shell/AdminIcon";

type Props = { articles: OwnArticleSummary[]; username: string; create: FormAction };

const stateLabels: Record<ArticleState, string> = { draft: "Draft", scheduled: "Scheduled", live: "Live" };

export function ArticlesAdmin({ articles, username, create }: Props) {
  return (
    <div className="pn-row">
      <PanelFrame
        title="Articles"
        headRight={
          <form action={create}>
            <SubmitButton variant="accent" size="sm" pendingLabel="Creating...">
              New article
            </SubmitButton>
          </form>
        }
      >
        {articles.length === 0 ? (
          <p className="font-mono text-sm text-ink-soft">No articles yet.</p>
        ) : (
          <ul className="flex flex-col gap-1">
            {articles.map((article) => (
              <li key={article.id}>
                <div className="pl">
                  <Link href={routes.writeEdit(article.id)} className="pl-main">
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
                  </Link>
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
    </div>
  );
}