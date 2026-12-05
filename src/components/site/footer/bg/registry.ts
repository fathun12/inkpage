import type { ComponentType } from "react";

// What an animation gets. run = false: pause (outside the screen, or the curtain is shut).
export type BgProps = { run: boolean; quality?: number };

type Entry = { label: string; load: () => Promise<{ default: ComponentType<BgProps> }> };

// One file per animation in this folder: a default-exported client component that fills its box, reads
// var(--fb-color) (the footer color) and var(--c-accent), and stops drawing when run is false.
// It is loaded only when it is chosen, so visitors never download the others.
// New animation: its file here, and one line below, for example
//   waves: { label: "Waves", load: () => import("./Waves") },
export const animations: Record<string, Entry> = {
  waves: { label: "Waves", load: () => import("./Waves") },
  flux: { label: "Flux lines", load: () => import("./FluxLines") },
  iridescence: { label: "Iridescence", load: () => import("./Iridescence") },
};