"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";

type Props = {
  // The clean address on the main domain. null = use the address in the browser.
  url: string | null;
  title: string;
};

const noop = () => () => {};
const button =
  "inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition-colors hover:text-ink focus-visible:text-ink";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

// Share: the phone's own share sheet when there is one, otherwise copy link, WhatsApp, X and Facebook.
export function ShareButtons({ url, title }: Props) {
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [note, setNote] = useState<string | null>(null);

  const link = () => url ?? window.location.href.split("#")[0];

  function say(text: string) {
    setNote(text);
    window.setTimeout(() => setNote(null), 2000);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      say("Link copied");
    } catch {
      say("Could not copy the link");
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url: link() });
    } catch {
      // the reader closed the share sheet
    }
  }

  function open(address: string) {
    window.open(address, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
      {canShare && (
        <button type="button" onClick={nativeShare} className={button} aria-label="Open share menu" title="Open share menu">
          <Icon>
            <path d="M12 15V4M8 8l4-4 4 4M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6" />
          </Icon>
        </button>
      )}
      <button type="button" onClick={copy} className={button} aria-label="Copy link" title="Copy link">
        <Icon>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </Icon>
      </button>
      {!canShare && (
        <>
          <button
            type="button"
            onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${link()}`)}`)}
            className={button}
            aria-label="Share on WhatsApp"
            title="WhatsApp"
          >
            <Icon>
              <path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8L4 20z" />
              <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-.8.8a3.5 3.5 0 0 1-1.5-1.5l.8-.8-1-2L9 9.5z" />
            </Icon>
          </button>
          <button
            type="button"
            onClick={() =>
              open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(link())}`)
            }
            className={button}
            aria-label="Share on X"
            title="X"
          >
            <Icon>
              <path d="M5 5l14 14M19 5L5 19" />
            </Icon>
          </button>
          <button
            type="button"
            onClick={() => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link())}`)}
            className={button}
            aria-label="Share on Facebook"
            title="Facebook"
          >
            <Icon>
              <path d="M15.5 4H13a3.5 3.5 0 0 0-3.5 3.5V10H7v3.5h2.5V20H13v-6.5h2.5l.5-3.5h-3V7.5c0-.3.2-.5.5-.5h2.5V4z" />
            </Icon>
          </button>
        </>
      )}
      <span role="status" className="ml-2 font-mono text-[11px] tracking-wide text-ink-soft">
        {note}
      </span>
    </div>
  );
}