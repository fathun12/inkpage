import { redirect } from "next/navigation";
import { ArticlesAdmin } from "@/components/admin/ArticlesAdmin";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { ArticlePanel } from "@/components/admin/write/ArticlePanel";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { routes } from "@/config/site";
import {
  createArticleResult,
  deleteArticleResult,
  publishArticleResult,
  saveArticleAction,
  signArticleImageAction,
  unpublishArticleResult,
} from "@/features/articles/actions";
import { getOwnArticle, getOwnArticles } from "@/features/articles/queries";
import { requireUser } from "@/features/auth/queries";
import { getProfileById } from "@/features/profile/queries";
import { getOwnSeries } from "@/features/series/queries";
import { savedText } from "@/lib/flash";

type Props = {
  searchParams: Promise<{ error?: string | string[]; saved?: string | string[]; edit?: string | string[] }>;
};

const first = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);

export default async function WriteListPage({ searchParams }: Props) {
  const sp = await searchParams;
  const user = await requireUser();
  const profile = await getProfileById(user.id);
  if (!profile) redirect(routes.setup);
  const articles = await getOwnArticles(user.id);
  const error = first(sp.error);
  const saved = first(sp.saved);
  const base = routes.write.split("?")[0];

  // Several editors can be open: one for each id in ?edit=.
  const found = await Promise.all(parseEditIds(first(sp.edit)).map((id) => getOwnArticle(user.id, id)));
  const open = found.flatMap((a) => a ?? []);
  const series = open.length > 0 ? await getOwnSeries(user.id) : [];
  const seriesOptions = series.map((s) => ({ id: s.id, title: s.title }));

  const panels = open.map((article) => (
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
      username={profile.username}
      backHref={base}
      fullHref={routes.writeEdit(article.id)}
      viewHref={article.state === "live" && article.slug ? routes.article(profile.username, article.slug) : null}
      previewHref={routes.articlePreview(profile.username, article.id)}
      save={saveArticleAction.bind(null, article.id)}
      signImage={signArticleImageAction.bind(null, article.id)}
      seriesOptions={seriesOptions}
      publish={publishArticleResult.bind(null, article.id)}
      unpublish={unpublishArticleResult.bind(null, article.id)}
      remove={deleteArticleResult.bind(null, article.id)}
      notice={null}
    />
  ));

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice tone="ok">{savedText(saved)}</FlashNotice>}
      <ArticlesAdmin
        articles={articles}
        username={profile.username}
        create={createArticleResult}
        selectedIds={open.map((a) => a.id)}
        panel={panels}
      />
    </div>
  );
}