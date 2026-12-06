"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { pagesTabLabels, resolveTab, tabHref, type PagesTab } from "@/config/item-data";
import { routes } from "@/config/site";
import {
  emailAddress,
  fileKey,
  githubName,
  steamIdNumber,
  whatsappNumber,
  readSite,
  siteLimits,
  siteMediaUrls,
  type NewsItem,
  type SiteSettings,
  type VisitItem,
} from "@/config/site-content";
import { requireUser } from "@/features/auth/queries";
import { findSitePaths, signSiteUpload } from "@/features/media/upload";
import { getProfileById } from "@/features/profile/queries";
import { redirectWithError, redirectWithSaved } from "@/lib/flash";
import { field } from "@/lib/form";
import { musicEmbed } from "@/lib/music";
import { createClient } from "@/lib/supabase/server";
import { firstError, isHttpUrl } from "@/lib/validation";
import type { ActionResult } from "@/types/form";
import type { VideoSignInput, VideoSignResult } from "@/types/media";
import { bannerSlots, wibToIso } from "@/config/shop-page-style";
import { sweepKeeping } from "./sweep";

const slotMax = {
  hero: siteLimits.hero,
  index: 1,
  gallery: siteLimits.gallery,
  about: 1,
  steam: 1,
  sitepage: 1,
  banner0: 1,
  banner1: 1,
  banner2: 1,
  banner3: 1,
  banner4: 1,
  banner5: 1,
  medialink: 1,
  sitepage2: 1,
  shopgallery: siteLimits.gallery,
  gallerypage: siteLimits.galleryPhotos,
  footerbg: 1,
  headerbg: 1,
} as const;
type Slot = keyof typeof slotMax;

// Which media slots each tab of the Pages screen has.
const tabSlots: Record<PagesTab, Slot[]> = {
  home: ["hero", "index", "gallery", "headerbg"],
  projects: [],
  writing: [],
  articles: [],
  about: ["about", "steam"],
  shop: ["sitepage", "sitepage2", "shopgallery", "medialink", ...bannerSlots],
  gallery: ["gallerypage"],
  footer: ["footerbg"],
};

function slotLabel(slot: Slot): string {
  if (slot === "hero") return "The hero";
  if (slot === "index") return "The list background";
  if (slot === "gallery") return "The gallery";
  if (slot === "steam") return "The Steam media";
  if (slot === "sitepage") return "The site-page media";
  if (slot === "medialink") return "The Media link photo";
  if (slot === "sitepage2") return "The second site-page media";
  if (slot === "shopgallery") return "The Shop gallery";
  if (slot === "gallerypage") return "The Gallery page";
  if (slot === "footerbg") return "The footer background media";
  if (slot === "headerbg") return "The header background media";
  if (slot.startsWith("banner")) return `The media of banner slide ${Number(slot.slice(6)) + 1}`;
  return "The About photo";
}

function text(label: string, max: number) {
  return z.string().trim().max(max, `${label} can be at most ${max} characters.`).optional();
}

const textSchema = z.object({
  hero_caption: text("The hero caption", siteLimits.caption),
  cards_title: text("The Writing label", siteLimits.title),
  cards_intro: text("The Writing text on Home", siteLimits.intro),
  articles_home_intro: text("The Articles text on Home", siteLimits.intro),
  projects_home_intro: text("The Projects text on Home", siteLimits.intro),
  biblia_home_intro: text("The Biblia text on Home", siteLimits.intro),
  github_home_intro: text("The GitHub text on Home", siteLimits.intro),
  links_title: text("The Links label", siteLimits.title),
  links_home_intro: text("The Links text on Home", siteLimits.intro),
  shop_home_intro: text("The Shop text on Home", siteLimits.intro),
  showcase_title: text("The Showcase label", siteLimits.title),
  showcase_intro: text("The Showcase text", siteLimits.intro),
  biblia_title: text("The Biblia label", siteLimits.title),
  biblia_intro: text("The Biblia text", siteLimits.intro),
  designs_title: text("The design projects label", siteLimits.title),
  designs_intro: text("The design projects text", siteLimits.intro),
  github_title: text("The GitHub label", siteLimits.title),
  steam_id: text("The Steam ID", 120),
  steam_id_2: text("The second Steam ID", 120),
  visit_title: text("The Visit website label", siteLimits.title),
  visit_home_intro: text("The Visit website text on Home", siteLimits.intro),
  projects_title: text("The Projects title", siteLimits.title),
  projects_intro: text("The Projects text", siteLimits.intro),
  writing_title: text("The Writing title", siteLimits.title),
  writing_intro: text("The Writing text", siteLimits.intro),
  articles_title: text("The Articles title", siteLimits.title),
  articles_intro: text("The Articles text", siteLimits.intro),
  about_title: text("The About title", siteLimits.title),
  shop_products_intro: text("The Products text", siteLimits.intro),
  shop_catalog_label: text("The Catalog link", siteLimits.title),
  gallery_title: text("The Gallery title", siteLimits.title),
  gallery_intro: text("The Gallery text", siteLimits.intro),
  about_body: text("The About text", siteLimits.aboutBody),
  alt_names: text("The other names", siteLimits.altNames * (siteLimits.altName + 1)),
  footer_note: text("The footer note", siteLimits.footerNote),
  contact_email: text("The email address", siteLimits.email),
  whatsapp: text("The WhatsApp number", 40),
  intro_note: text("The intro note", siteLimits.introNote),
});

function readNews(formData: FormData): { items: NewsItem[] } | { error: string } {
  const items: NewsItem[] = [];
  for (let i = 0; i < siteLimits.news; i++) {
    const line = field(formData, `news_text_${i}`);
    const url = field(formData, `news_url_${i}`);
    if (!line) {
      if (url) return { error: `News line ${i + 1} has a link but no text.` };
      continue;
    }
    if (line.length > siteLimits.newsText) {
      return { error: `News line ${i + 1} can be at most ${siteLimits.newsText} characters.` };
    }
    if (url && !isHttpUrl(url)) {
      return { error: `The link of news line ${i + 1} must start with http:// or https://` };
    }
    items.push({ text: line, url: url ?? null });
  }
  return { items };
}

function readVisitForm(formData: FormData): { items: VisitItem[] } | { error: string } {
  const items: VisitItem[] = [];
  for (let i = 0; i < siteLimits.visits; i++) {
    const name = field(formData, `visit_name_${i}`);
    const url = field(formData, `visit_url_${i}`);
    const body = field(formData, `visit_body_${i}`);
    if (!name && !url) {
      if (body) return { error: `Site ${i + 1} has a description but no name and no address.` };
      continue;
    }
    if (!name) return { error: `Site ${i + 1} has an address but no name.` };
    if (!url) return { error: `Site ${i + 1} has a name but no address.` };
    if (name.length > siteLimits.visitName) {
      return { error: `The name of site ${i + 1} can be at most ${siteLimits.visitName} characters.` };
    }
    if (!isHttpUrl(url)) return { error: `The address of site ${i + 1} must start with http:// or https://` };
    if (body && body.length > siteLimits.visitBody) {
      return { error: `The description of site ${i + 1} can be at most ${siteLimits.visitBody} characters.` };
    }
    items.push({ name, body: body ?? null, url });
  }
  return { items };
}

// Kept items + new uploads. A list of one (list background, About photo) is replaced by a new upload.
function merge(
  slot: Slot,
  old: string[],
  removed: Set<string>,
  added: string[],
): { list: string[] } | { error: string } {
  const max = slotMax[slot];
  const kept = old.filter((url) => !removed.has(url));
  if (max === 1) return { list: added.length > 0 ? [added[added.length - 1]] : kept.slice(0, 1) };
  if (kept.length + added.length > max) {
    return { error: `${slotLabel(slot)} can hold up to ${max} items. Remove some first.` };
  }
  return { list: [...kept, ...added] };
}

function strings(formData: FormData, name: string): string[] {
  return formData.getAll(name).filter((x): x is string => typeof x === "string");
}

const one = (url: string | null | undefined): string[] => (url ? [url] : []);

// Called by the browser before it uploads a file straight to Storage.
export async function signSiteUploadAction(input: VideoSignInput): Promise<VideoSignResult> {
  const user = await requireUser();
  return signSiteUpload(user.id, input);
}

function ok(message: string): ActionResult {
  return { ok: true, message };
}

function fail(message: string): ActionResult {
  return { ok: false, message };
}

// Saves ONE tab of the Pages screen (the form says which one in "tab"). The other tabs keep what they have.
// It RETURNS the result; the doors at the end of the file turn it into a redirect (old) or hand it back (new).
// sweepOnFail: after a redirect a file that was uploaded but not saved is lost, so the old door deletes it on a
// failure. The new door keeps the panel open with the file still in the form, so on a failure nothing is deleted.
async function saveSite(formData: FormData, sweepOnFail: boolean): Promise<ActionResult> {
  const user = await requireUser();
  const tab = resolveTab(field(formData, "tab"));
  const current = await getProfileById(user.id);
  const old = readSite(current?.site);

  const abort = async (message: string): Promise<ActionResult> => {
    if (sweepOnFail) await sweepKeeping(user.id, siteMediaUrls(old));
    return fail(message);
  };

  const parsed = textSchema.safeParse({
    hero_caption: field(formData, "hero_caption"),
    cards_title: field(formData, "cards_title"),
    cards_intro: field(formData, "cards_intro"),
    articles_home_intro: field(formData, "articles_home_intro"),
    projects_home_intro: field(formData, "projects_home_intro"),
    biblia_home_intro: field(formData, "biblia_home_intro"),
    github_home_intro: field(formData, "github_home_intro"),
    links_title: field(formData, "links_title"),
    links_home_intro: field(formData, "links_home_intro"),
    shop_home_intro: field(formData, "shop_home_intro"),
    showcase_title: field(formData, "showcase_title"),
    showcase_intro: field(formData, "showcase_intro"),
    biblia_title: field(formData, "biblia_title"),
    biblia_intro: field(formData, "biblia_intro"),
    designs_title: field(formData, "designs_title"),
    designs_intro: field(formData, "designs_intro"),
    github_title: field(formData, "github_title"),
    steam_id: field(formData, "steam_id"),
    steam_id_2: field(formData, "steam_id_2"),
    visit_title: field(formData, "visit_title"),
    visit_home_intro: field(formData, "visit_home_intro"),
    projects_title: field(formData, "projects_title"),
    projects_intro: field(formData, "projects_intro"),
    writing_title: field(formData, "writing_title"),
    writing_intro: field(formData, "writing_intro"),
    articles_title: field(formData, "articles_title"),
    articles_intro: field(formData, "articles_intro"),
    about_title: field(formData, "about_title"),
    shop_products_intro: field(formData, "shop_products_intro"),
    shop_catalog_label: field(formData, "shop_catalog_label"),
    gallery_title: field(formData, "gallery_title"),
    gallery_intro: field(formData, "gallery_intro"),
    about_body: field(formData, "about_body"),
    alt_names: field(formData, "alt_names"),
    footer_note: field(formData, "footer_note"),
    contact_email: field(formData, "contact_email"),
    whatsapp: field(formData, "whatsapp"),
    intro_note: field(formData, "intro_note"),
  });
  if (!parsed.success) return abort(firstError(parsed.error));
  const v = parsed.data;

  const oldBySlot: Record<Slot, string[]> = {
    hero: old.hero,
    index: one(old.indexMedia),
    gallery: old.gallery,
    about: one(old.about.photo),
    steam: one(old.steamMedia),
    sitepage: one(old.shopPage.siteMedia),
    banner0: one(old.shopPage.banners[0]?.media),
    banner1: one(old.shopPage.banners[1]?.media),
    banner2: one(old.shopPage.banners[2]?.media),
    banner3: one(old.shopPage.banners[3]?.media),
    banner4: one(old.shopPage.banners[4]?.media),
    banner5: one(old.shopPage.banners[5]?.media),
    medialink: one(old.shopPage.mediaLinkMedia),
    sitepage2: one(old.shopPage.siteMedia2),
    shopgallery: old.shopPage.gallery,
    gallerypage: old.galleryPage.photos,
    footerbg: one(old.footerMedia),
    headerbg: one(old.headerMedia),
  };
  const lists: Partial<Record<Slot, string[]>> = {};
  for (const slot of tabSlots[tab]) {
    const found = await findSitePaths(user.id, strings(formData, `add_${slot}`));
    if ("error" in found) return abort(found.error);
    const merged = merge(slot, oldBySlot[slot], new Set(strings(formData, `remove_${slot}`)), found.urls);
    if ("error" in merged) return abort(merged.error);
    lists[slot] = merged.list;
  }
  const got = (slot: Slot): string[] => lists[slot] ?? oldBySlot[slot];

  const next: SiteSettings = { ...old };
  if (tab === "home") {
    const news = readNews(formData);
    if ("error" in news) return abort(news.error);
    next.news = news.items;
    next.heroCaption = v.hero_caption ?? null;
    next.cardsTitle = v.cards_title ?? null;
    next.cardsIntro = v.cards_intro ?? null;
    next.articlesHomeIntro = v.articles_home_intro ?? null;
    next.projectsHomeIntro = v.projects_home_intro ?? null;
    next.bibliaHomeIntro = v.biblia_home_intro ?? null;
    next.githubHomeIntro = v.github_home_intro ?? null;
    next.linksTitle = v.links_title ?? null;
    next.linksHomeIntro = v.links_home_intro ?? null;
    next.shopHomeIntro = v.shop_home_intro ?? null;
    next.showcaseTitle = v.showcase_title ?? null;
    next.showcaseIntro = v.showcase_intro ?? null;
    const biblia = field(formData, "biblia_url");
    if (biblia && !isHttpUrl(biblia)) return abort("The Biblia address must start with http:// or https://");
    next.bibliaUrl = biblia ? biblia.replace(/\/+$/, "") : null;
    next.bibliaTitle = v.biblia_title ?? null;
    next.bibliaIntro = v.biblia_intro ?? null;
    const designs = field(formData, "designs_url");
    if (designs && !isHttpUrl(designs)) return abort("The House Showcase address must start with http:// or https://");
    next.designsUrl = designs ? designs.replace(/\/+$/, "") : null;
    next.designsTitle = v.designs_title ?? null;
    next.designsIntro = v.designs_intro ?? null;
    // A pasted address or an @ is accepted: only the username is kept.
    const gh = field(formData, "github_user")
      ?.replace(/^https?:\/\/(www\.)?github\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "");
    if (gh && !githubName(gh)) {
      return abort("The GitHub username can only use letters, numbers and hyphens, up to 39 characters.");
    }
    next.githubUser = gh ? gh : null;
    next.githubTitle = v.github_title ?? null;
    const visits = readVisitForm(formData);
    if ("error" in visits) return abort(visits.error);
    next.visits = visits.items;
    next.visitTitle = v.visit_title ?? null;
    next.visitHomeIntro = v.visit_home_intro ?? null;
    const music = field(formData, "music_url");
    if (music && !musicEmbed(music)) {
      return abort("The music link must be a YouTube or Spotify link (a video, a song or a playlist).");
    }
    next.musicUrl = music ?? null;
    next.hero = got("hero");
    next.indexMedia = got("index")[0] ?? null;
    next.gallery = got("gallery");
    next.headerMedia = got("headerbg")[0] ?? null;

    const headlines: string[] = [];
    for (let i = 0; i < siteLimits.introHeadlines; i++) {
      const h = field(formData, `intro_headline_${i}`);
      if (!h) continue;
      if (h.length > siteLimits.introHeadline) {
        return abort(`Big sentence ${i + 1} can be at most ${siteLimits.introHeadline} characters.`);
      }
      headlines.push(h);
    }
    next.intro = {
      enabled: formData.get("intro_enabled") === "on",
      greetings: old.intro.greetings,
      note: v.intro_note ?? null,
      headlines,
    };
    next.showClock = formData.get("show_clock") === "on";
  }
  if (tab === "projects") next.projects = { title: v.projects_title ?? null, intro: v.projects_intro ?? null };
  if (tab === "writing") next.writing = { title: v.writing_title ?? null, intro: v.writing_intro ?? null };
  if (tab === "articles") next.articles = { title: v.articles_title ?? null, intro: v.articles_intro ?? null };
  if (tab === "shop") {
    const lines: { text: string; url: string | null }[] = [];
    for (let i = 0; i < siteLimits.news; i++) {
      const t = field(formData, `shop_news_text_${i}`);
      if (!t) continue;
      if (t.length > siteLimits.newsText) {
        return abort(`News line ${i + 1} can be at most ${siteLimits.newsText} characters.`);
      }
      const u = field(formData, `shop_news_url_${i}`);
      if (u && !isHttpUrl(u)) return abort(`The link of news line ${i + 1} must start with http:// or https://`);
      lines.push({ text: t, url: u ?? null });
    }
    const evName = field(formData, "shop_event_name");
    const evPercent = field(formData, "shop_event_percent");
    const evStart = field(formData, "shop_event_start");
    const evEnd = field(formData, "shop_event_end");
    const evCode = field(formData, "shop_event_code");
    let event: { name: string; percent: number | null; start: string | null; end: string; code: string | null } | null =
      null;
    if (evName || evPercent || evStart || evEnd || evCode) {
      if (!evName || !evEnd) return abort("The event needs a name and an end time.");
      if (evName.length > siteLimits.eventName) {
        return abort(`The event name can be at most ${siteLimits.eventName} characters.`);
      }
      if (evCode && evCode.length > siteLimits.eventCode) {
        return abort(`The event code can be at most ${siteLimits.eventCode} characters.`);
      }
      const percent = evPercent ? Number(evPercent) : null;
      if (percent !== null && (!Number.isInteger(percent) || percent < 1 || percent > 99)) {
        return abort("The percent must be a whole number from 1 to 99.");
      }
      const end = wibToIso(evEnd);
      if (!end) return abort("The end time of the event is not a valid date and time.");
      const start = evStart ? wibToIso(evStart) : null;
      if (evStart && !start) return abort("The start time of the event is not a valid date and time.");
      if (start && Date.parse(start) >= Date.parse(end)) return abort("The event must end after it starts.");
      event = { name: evName, percent, start, end, code: evCode ?? null };
    }
    const banners: {
      media: string;
      title: string | null;
      text: string | null;
      label: string | null;
      url: string | null;
    }[] = [];
    for (let i = 0; i < bannerSlots.length; i++) {
      const media = got(bannerSlots[i])[0] ?? null;
      const bTitle = field(formData, `shop_banner_title_${i}`);
      const bText = field(formData, `shop_banner_text_${i}`);
      const bLabel = field(formData, `shop_banner_label_${i}`);
      const bUrl = field(formData, `shop_banner_url_${i}`);
      if (!media) {
        if (bTitle || bText || bLabel || bUrl) return abort(`Banner slide ${i + 1} has text but no media.`);
        continue;
      }
      if (bTitle && bTitle.length > siteLimits.title) {
        return abort(`Banner slide ${i + 1}: the title can be at most ${siteLimits.title} characters.`);
      }
      if (bText && bText.length > siteLimits.intro) {
        return abort(`Banner slide ${i + 1}: the text can be at most ${siteLimits.intro} characters.`);
      }
      if (bLabel && bLabel.length > siteLimits.bannerLabel) {
        return abort(`Banner slide ${i + 1}: the button text can be at most ${siteLimits.bannerLabel} characters.`);
      }
      if (bUrl && !isHttpUrl(bUrl)) return abort(`Banner slide ${i + 1}: the link must start with http:// or https://`);
      if (bLabel && !bUrl) return abort(`Banner slide ${i + 1}: the button has a text but no link.`);
      banners.push({ media, title: bTitle ?? null, text: bText ?? null, label: bUrl ? (bLabel ?? null) : null, url: bUrl ?? null });
    }
    const siteButtons: { label: string; url: string }[] = [];
    for (let i = 0; i < siteLimits.siteButtons; i++) {
      const bLabel = field(formData, `shop_site_btn_label_${i}`);
      const bUrl = field(formData, `shop_site_btn_url_${i}`);
      if (!bLabel && !bUrl) continue;
      if (!bLabel || !bUrl) return abort(`Site-page button ${i + 1} needs both a text and a link.`);
      if (bLabel.length > siteLimits.bannerLabel) {
        return abort(`Site-page button ${i + 1}: the text can be at most ${siteLimits.bannerLabel} characters.`);
      }
      if (!isHttpUrl(bUrl)) return abort(`Site-page button ${i + 1}: the link must start with http:// or https://`);
      siteButtons.push({ label: bLabel, url: bUrl });
    }
    // Up to five texts, each with a main text, an H2 and an H3. Empty ones are skipped; the others keep their order.
    const siteTexts: { main: string | null; h2: string | null; h3: string | null }[] = [];
    for (let i = 0; i < siteLimits.siteTexts; i++) {
      const main = field(formData, `shop_site_main_${i}`);
      const h2 = field(formData, `shop_site_h2_${i}`);
      const h3 = field(formData, `shop_site_h3_${i}`);
      if (!main && !h2 && !h3) continue;
      if (main && main.length > siteLimits.siteMain) {
        return abort(`Site-page text ${i + 1}: the main text can be at most ${siteLimits.siteMain} characters.`);
      }
      if (h2 && h2.length > siteLimits.siteH2) {
        return abort(`Site-page text ${i + 1}: the H2 can be at most ${siteLimits.siteH2} characters.`);
      }
      if (h3 && h3.length > siteLimits.siteH3) {
        return abort(`Site-page text ${i + 1}: the H3 can be at most ${siteLimits.siteH3} characters.`);
      }
      siteTexts.push({ main: main ?? null, h2: h2 ?? null, h3: h3 ?? null });
    }
    next.shopPage = {
      ...old.shopPage,
      banners,
      siteTexts,
      siteButtons,
      productsIntro: v.shop_products_intro ?? null,
      catalogLabel: v.shop_catalog_label ?? null,
      showClock: formData.get("shop_clock") === "on",
      news: lines,
      event,
      siteMedia: got("sitepage")[0] ?? null,
      mediaLinkMedia: got("medialink")[0] ?? null,
      siteMedia2: got("sitepage2")[0] ?? null,
      gallery: got("shopgallery"),
      visitIntro: field(formData, "shop_visit_intro")?.slice(0, siteLimits.intro) ?? null,
      newInTitle: field(formData, "shop_newin_title")?.slice(0, siteLimits.title) ?? null,
      newInText: field(formData, "shop_newin_text")?.slice(0, siteLimits.intro) ?? null,
      newInLabel: field(formData, "shop_newin_label")?.slice(0, siteLimits.bannerLabel) ?? null,
      featuredTitle: field(formData, "shop_featured_title")?.slice(0, siteLimits.title) ?? null,
      featuredText: field(formData, "shop_featured_text")?.slice(0, siteLimits.intro) ?? null,
      featured: [field(formData, "shop_featured_0"), field(formData, "shop_featured_1")]
        .filter((x): x is string => Boolean(x))
        .filter((x, i, all) => all.indexOf(x) === i)
        .map((x) => x.slice(0, 64)),
      mediaLinkTitle: field(formData, "shop_medialink_title")?.slice(0, siteLimits.title) ?? null,
      mediaLinkText: field(formData, "shop_medialink_text")?.slice(0, siteLimits.intro) ?? null,
      mediaLinkLabel: field(formData, "shop_medialink_label")?.slice(0, siteLimits.bannerLabel) ?? null,
    };
  }
  if (tab === "gallery") {
    next.galleryPage = { title: v.gallery_title ?? null, intro: v.gallery_intro ?? null, photos: got("gallerypage") };
  }
  if (tab === "about") {
    next.about = { title: v.about_title ?? null, body: v.about_body ?? null, photo: got("about")[0] ?? null };
    next.steamMedia = got("steam")[0] ?? null;
    // One name per line. Empty lines and repeats are dropped.
    const names = (v.alt_names ?? "")
      .split(/\r?\n/)
      .map((n) => n.trim())
      .filter(Boolean);
    if (names.length > siteLimits.altNames) {
      return abort(`Write at most ${siteLimits.altNames} other names, one per line.`);
    }
    if (names.some((n) => n.length > siteLimits.altName)) {
      return abort(`Each other name can be at most ${siteLimits.altName} characters.`);
    }
    next.alternateNames = [...new Set(names)];
    // A pasted profile address is accepted: only the 17 digits are kept.
    const steam = v.steam_id
      ?.replace(/^https?:\/\/(www\.)?steamcommunity\.com\/profiles\//i, "")
      .replace(/[/?#].*$/, "");
    if (steam && !steamIdNumber(steam)) {
      return abort(
        "The Steam ID must be 17 digits that start with 7656119. Example: 76561198324590157. A custom address (/id/name) does not work here.",
      );
    }
    next.steamId = steam ? steam : null;
    const steam2 = v.steam_id_2
      ?.replace(/^https?:\/\/(www\.)?steamcommunity\.com\/profiles\//i, "")
      .replace(/[/?#].*$/, "");
    if (steam2 && !steamIdNumber(steam2)) {
      return abort(
        "The second Steam ID must be 17 digits that start with 7656119. Example: 76561198324590157. A custom address (/id/name) does not work here.",
      );
    }
    next.steamId2 = steam2 ? steam2 : null;
  }
  if (tab === "footer") {
    next.footerNote = v.footer_note ?? null;
    next.footerMedia = got("footerbg")[0] ?? null;
    const email = v.contact_email ?? null;
    if (email && !emailAddress(email)) return abort("The email address is not valid. Example: name@example.com");
    next.contactEmail = email;
    // Spaces, dashes, dots and brackets are removed, and so is a + at the start.
    const wa = v.whatsapp?.replace(/[\s().-]/g, "").replace(/^\+/, "") ?? "";
    if (wa && !whatsappNumber(wa)) {
      return abort(
        "The WhatsApp number must start with the country code and have 8 to 15 digits, with no 0 in front. Example: 6281234567890",
      );
    }
    next.whatsapp = wa ? wa : null;
  }

  // Credits come as credit__<file name>. An empty box clears a credit. Only credits of files in use are kept.
  const typed: Record<string, string> = {};
  const cleared = new Set<string>();
  for (const [name, value] of formData.entries()) {
    if (!name.startsWith("credit__") || typeof value !== "string") continue;
    const key = name.slice("credit__".length);
    if (!/^[\w.-]+$/.test(key)) continue;
    const t = value.trim();
    if (t) typed[key] = t.slice(0, siteLimits.credit);
    else cleared.add(key);
  }
  const merged = { ...old.credits };
  for (const key of cleared) delete merged[key];
  Object.assign(merged, typed);
  const used = new Set(siteMediaUrls(next).map(fileKey));
  next.credits = Object.fromEntries(Object.entries(merged).filter(([key]) => used.has(key)));

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ site: next }).eq("id", user.id);
  if (error) {
    const missing = error.code === "PGRST204" || error.code === "42703";
    return abort(
      missing
        ? "The database does not know these settings yet. Run the newest migration (20261124010000_site_pages.sql) in Supabase, then save again."
        : `Could not save: ${error.message}`,
    );
  }

  const leftover = await sweepKeeping(user.id, siteMediaUrls(next));
  if (leftover) return ok(`${pagesTabLabels[tab]} saved, but old files could not be deleted from storage: ${leftover}`);
  return ok(`${pagesTabLabels[tab]} saved.`);
}

// ---- Old door: redirect with a message (kept, no screen uses it now) ----

export async function saveSiteAction(formData: FormData): Promise<void> {
  const back = tabHref(resolveTab(field(formData, "tab")));
  const result = await saveSite(formData, true);
  if (result.ok) return redirectWithSaved(back, result.message);
  return redirectWithError(back, result.message);
}

// ---- New door: returns the result, no redirect (Pages, every tab) ----

export async function saveSiteResult(formData: FormData): Promise<ActionResult> {
  const result = await saveSite(formData, false);
  if (result.ok) revalidatePath(routes.pages.split("?")[0]);
  return result;
}