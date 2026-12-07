import { WriteList } from "@/components/admin/ArticlesAdmin";
import { PageTextForm } from "@/components/admin/PagesForm";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { EditSync } from "@/components/admin/panel/EditSync";
import { ArticlePanel } from "@/components/admin/write/ArticlePanel";
import { CloseList, WriteLauncher } from "@/components/admin/write/WriteLauncher";
import { tabHref } from "@/config/item-data";
import { routes } from "@/config/site";
import type { SiteSettings } from "@/config/site-content";
import {
  createArticleResult,
  deleteArticleResult,
  publishArticleResult,
  saveArticleAction,
  signArticleImageAction,
  unpublishArticleResult,
} from "@/features/articles/actions";
import { getOwnArticle, getOwnArticles } from "@/features/articles/queries";
import { getOwnSeries } from "@/features/series/queries";
import { saveSiteResult } from "@/features/site/actions";

type Props = {
  userId: string;
  username: string;
  site: SiteSettings;
  formKey: string;
  // The raw ?edit= value: the editors that are open.
  editRaw: string | undefined;
  // ?list=1: the list of articles is open.
  listOpen: boolean;
};

// The Articles tab of Pages: the title and text panel (with the Write buttons inside), the list of articles
// (when you press Write) and one editor panel for each open article.
export async function ArticlesTab({ userId, username, site, formKey, editRaw, listOpen }: Props) {
  const articles = await getOwnArticles(userId);
  const found = await Promise.all(parseEditIds(editRaw).map((id) => getOwnArticle(userId, id)));
  const open = found.flatMap((a) => a ?? []);
  const series = open.length > 0 ? await getOwnSeries(userId) : [];
  const seriesOptions = series.map((s) => ({ id: s.id, title: s.title }));
  const back = tabHref("articles");

  return (
    <div className="pn-row" data-split={open.length > 0 ? "" : undefined}>
      <EditSync known={articles.map((a) => a.id)} />
      <div className="flex flex-col gap-6">
        <PageTextForm
          key={`text-${formKey}`}
          tab="articles"
          name="Articles"
          value={site.articles}
          action={saveSiteResult}
          extra={<WriteLauncher writeHref={routes.write} />}
        />
        {listOpen && (
          <WriteList
            articles={articles}
            username={username}
            create={createArticleResult}
            selectedIds={open.map((a) => a.id)}
            local
            close={<CloseList />}
          />
        )}
      </div>
      {open.map((article) => (
        <ArticlePanel
          key={article.id}
          articleId={article.id}
          initial={{
            title: article.title,
            subtitle: article.subtitle ?? "",
            doc: article.content,
            status: article.status,
            state: article.state,
            slug: article.slug,
            cover: article.cover_url,
            tags: article.tags,
            seriesId: article.series_id,
            seriesPosition: article.series_position,
          }}
          username={username}
          backHref={back}
          fullHref={routes.writeEdit(article.id)}
          viewHref={article.state === "live" && article.slug ? routes.article(username, article.slug) : null}
          previewHref={routes.articlePreview(username, article.id)}
          save={saveArticleAction.bind(null, article.id)}
          signImage={signArticleImageAction.bind(null, article.id)}
          seriesOptions={seriesOptions}
          publish={publishArticleResult.bind(null, article.id)}
          unpublish={unpublishArticleResult.bind(null, article.id)}
          remove={deleteArticleResult.bind(null, article.id)}
          notice={null}
        />
      ))}
    </div>
  );
}