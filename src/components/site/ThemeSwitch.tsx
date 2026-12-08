"use client";

import { useSyncExternalStore } from "react";

export type Mode = "system" | "light" | "dark";

const KEY = "site-mode";
const EVENT = "site-mode";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function read(): Mode {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function apply(mode: Mode) {
  try {
    if (mode === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, mode);
  } catch {
    // Private mode: the choice just lasts until the page closes.
  }
  if (mode === "system") document.documentElement.removeAttribute("data-site-mode");
  else document.documentElement.setAttribute("data-site-mode", mode);
  window.dispatchEvent(new Event(EVENT));
}

// Does the device itself prefer dark? (Used when the mode is System.)
function subscribeDevice(callback: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function readDevice(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}

type Props = { control?: { value: Mode; onChange: (mode: Mode) => void } };

const icon = {
  width: 14,
  height: 14,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "square" as const,
  strokeLinejoin: "miter" as const,
  "aria-hidden": true,
};

// Light or Dark as a two-position switch. The visitor follows the device until the switch is pressed.
// Pressing it to the same look as the device goes back to following the device. The choice is kept in this
// visitor's browser only. With "control" (Customize preview) it touches neither <html> nor the browser storage.
export function ThemeSwitch({ control }: Props) {
  const stored = useSyncExternalStore(subscribe, read, () => "system" as Mode);
  const deviceDark = useSyncExternalStore(subscribeDevice, readDevice, () => false);
  const mode = control ? control.value : stored;
  const choose = control ? control.onChange : apply;
  const dark = mode === "system" ? deviceDark : mode === "dark";
  const toggle = () => {
    const next: Mode = dark ? "light" : "dark";
    choose((next === "dark") === deviceDark ? "system" : next);
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={toggle}
      className="relative inline-flex h-7 w-14 shrink-0 cursor-pointer items-center border border-band-ink"
    >
      <span
        aria-hidden
        className={`absolute inset-y-0.5 left-0.5 w-6 bg-band-ink transition-transform duration-(--dur-base) ease-out ${
          dark ? "translate-x-[26px]" : ""
        }`}
      />
      <span
        className={`relative z-10 flex w-1/2 justify-center transition-colors duration-(--dur-base) ${
          dark ? "text-band-ink" : "text-band"
        }`}
      >
        <svg {...icon}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
      <span
        className={`relative z-10 flex w-1/2 justify-center transition-colors duration-(--dur-base) ${
          dark ? "text-band" : "text-band-ink"
        }`}
      >
        <svg {...icon}>
          <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5Z" />
        </svg>
      </span>
    </button>
  );
}