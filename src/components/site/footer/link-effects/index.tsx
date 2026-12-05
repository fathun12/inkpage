import type { ComponentType } from "react";
import type { FooterLinkEffect } from "@/config/footer-links";
import "@/styles/footer-links.css";
import { Lottery } from "./Lottery";
import { Scramble } from "./Scramble";
import { Swap } from "./Swap";

type Fx = ComponentType<{ text: string }>;

// One file per effect. Sweep has no file: it is only a class (.site-ul in site.css).
// New effect (Lottie later): its id in config\footer-links.ts, its file here, and one line in each list below.
const effects: Partial<Record<FooterLinkEffect, Fx>> = { scramble: Scramble, lottery: Lottery, swap: Swap };
const classes: Record<FooterLinkEffect, string> = {
  sweep: "site-ul",
  scramble: "fl fl-hot",
  lottery: "fl",
  swap: "fl",
};

// The class for the link itself (the <a> or <button>).
export function linkClass(effect: FooterLinkEffect): string {
  return classes[effect];
}

// The text inside the link, with the chosen effect.
export function LinkText({ effect, text }: { effect: FooterLinkEffect; text: string }) {
  const Fx = effects[effect];
  return Fx ? <Fx text={text} /> : <>{text}</>;
}