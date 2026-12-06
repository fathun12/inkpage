// The sections of the Home tab of Pages. Each one is a branch of the admin menu (?tab=home&s=<id>).
// The title MUST be the same as the title of the Section in components/admin/PagesForm.tsx.
import type { AdminIconName } from "@/config/admin-menu";
import { routes } from "@/config/site";

export type HomeSection = { id: string; title: string; icon: AdminIconName };

export const homeSections: HomeSection[] = [
  { id: "news", title: "News bar", icon: "file" },
  { id: "intro", title: "Intro", icon: "pen" },
  { id: "hero", title: "Hero", icon: "image" },
  { id: "header-bg", title: "Header background", icon: "layout" },
  { id: "titles", title: "Section titles", icon: "edit" },
  { id: "biblia", title: "Biblia", icon: "folder" },
  { id: "designs", title: "Design projects", icon: "palette" },
  { id: "github", title: "GitHub", icon: "link" },
  { id: "visit", title: "Visit website", icon: "external" },
  { id: "music", title: "Music", icon: "sliders" },
  { id: "link-list", title: "Link list", icon: "layers" },
  { id: "gallery", title: "Gallery", icon: "card" },
];

export function resolveHomeSection(raw: string | null | undefined): string {
  return homeSections.some((s) => s.id === raw) ? (raw as string) : homeSections[0].id;
}

// The id of a Section by its title (null = not a Home section, so it is always shown).
export function homeSectionOf(title: string): string | null {
  return homeSections.find((s) => s.title === title)?.id ?? null;
}

export function homeSectionHref(id: string): string {
  return `${routes.pages}?tab=home&s=${id}`;
}