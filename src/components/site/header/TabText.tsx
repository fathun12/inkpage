import type { HeaderTabs } from "@/config/header-tabs";
import { LinkText, linkClass } from "../footer/link-effects";
import "@/styles/header-tabs.css";

// The class for the tab link: the hover effect (shared with the footer links) and the click effect.
export function tabClass(tabs: HeaderTabs): string {
  const hover = tabs.effect === "none" ? "" : linkClass(tabs.effect);
  return `${hover} ${tabs.click === "jelly" ? "hj" : ""}`.trim();
}

// The text inside the tab, with the chosen hover effect, wrapped for the jelly when it is on.
export function TabText({ tabs, text }: { tabs: HeaderTabs; text: string }) {
  const inner = tabs.effect === "none" ? text : <LinkText effect={tabs.effect} text={text} />;
  return tabs.click === "jelly" ? <span className="hj-t">{inner}</span> : <>{inner}</>;
}