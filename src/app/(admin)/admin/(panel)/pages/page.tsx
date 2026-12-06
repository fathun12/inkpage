import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GalleryPageForm } from "@/components/admin/GalleryPageForm";
import { AboutForm, FooterForm, HomeForm, PageTextForm } from "@/components/admin/PagesForm";
import { parseEditIds } from "@/components/admin/panel/edit-list";
import { ProjectItems } from "@/components/admin/ProjectItems";
import { WritingItems } from "@/components/admin/WritingItems";
import { ButtonLink } from "@/components/ui/Button";
import { FlashNotice } from "@/components/ui/FlashNotice";
import { resolveTab, tabHref } from "@/config/item-data";
import { routes } from "@/config/site";
import { readSite } from "@/config/site-content";
import { requireUser } from "@/features/auth/queries";
import { deleteBlockResult, reorderBlocksResult, setBlockFlagResult } from "@/features/blocks/actions";
import { getOwnBlocks } from "@/features/blocks/queries";
import { getProfileById } from "@/features/profile/queries";
import { saveSiteResult, signSiteUploadAction } from "@/features/site/actions";
import { saveProjectResult, saveWritingResult } from "@/features/site/items";
import { savedText } from "@/lib/flash";
import { ShopTab } from "./ShopTab";

export const metadata: Metadata = { title: "Pages" };

type Props = {
  searchParams: Promise<{
    error?: string;
    saved?: string;
    t?: string;
    tab?: string;
    edit?: string;
    new?: string;
  }>;
};

const barActions = { remove: deleteBlockResult, setFlag: setBlockFlagResult, reorder: reorderBlocksResult };

export default async function PagesPage({ searchParams }: Props) {
  const { error, saved, t, tab: rawTab, edit, new: addRaw } = await searchParams;
  const tab = resolveTab(rawTab);
  const user = await requireUser();
  const profile = await getProfileById(user.id);
  if (!profile) redirect(routes.setup);
  const blocks = await getOwnBlocks(user.id);
  const site = readSite(profile.site);
  const formKey = `${tab}-${t ?? "initial"}`;
  const editIds = parseEditIds(edit);
  const adding = addRaw !== undefined;

  return (
    <div className="flex flex-col gap-6">
      {error && <FlashNotice key={t} tone="error">{error}</FlashNotice>}
      {saved && <FlashNotice key={t} tone="ok">{savedText(saved)}</FlashNotice>}

      {tab === "home" && (
        <div className="pn-row">
          <HomeForm key={formKey} action={saveSiteResult} sign={signSiteUploadAction} site={site} />
        </div>
      )}

      {tab === "projects" && (
        <ProjectItems
          blocks={blocks}
          actions={{ ...barActions, save: saveProjectResult }}
          sign={signSiteUploadAction}
          base={tabHref("projects")}
          editIds={editIds}
          adding={adding}
          textPanel={
            <PageTextForm
              key={`text-${formKey}`}
              tab="projects"
              name="Projects"
              value={site.projects}
              action={saveSiteResult}
              closeHref={tabHref("projects")}
            />
          }
        />
      )}

      {tab === "writing" && (
        <WritingItems
          blocks={blocks}
          actions={{ ...barActions, save: saveWritingResult }}
          sign={signSiteUploadAction}
          base={tabHref("writing")}
          editIds={editIds}
          adding={adding}
          textPanel={
            <PageTextForm
              key={`text-${formKey}`}
              tab="writing"
              name="Writing"
              value={site.writing}
              action={saveSiteResult}
              closeHref={tabHref("writing")}
            />
          }
        />
      )}

      {tab === "articles" && (
        <>
          <PageTextForm key={formKey} tab="articles" name="Articles" value={site.articles} action={saveSiteResult} />
          <p className="text-sm text-ink-soft">The articles themselves are written and managed in Write.</p>
          <div>
            <ButtonLink href={routes.write} size="sm">
              Open Write
            </ButtonLink>
          </div>
        </>
      )}

      {tab === "shop" && (
        <div className="pn-row">
          <ShopTab key={formKey} action={saveSiteResult} sign={signSiteUploadAction} site={site} />
        </div>
      )}
      {tab === "gallery" && <GalleryPageForm key={formKey} action={saveSiteResult} sign={signSiteUploadAction} site={site} />}
      {tab === "about" && <AboutForm key={formKey} action={saveSiteResult} sign={signSiteUploadAction} site={site} />}
      {tab === "footer" && <FooterForm key={formKey} action={saveSiteResult} sign={signSiteUploadAction} site={site} />}
    </div>
  );
}