"use client";

import { useEffect, useRef } from "react";
import { Img } from "@/components/ui/Img";
import { mediaKind } from "@/lib/site-view";

// Picture, GIF or video behind the footer (Background = Media). It fills the footer and sits behind the text.
// A video is muted and loops, plays only while the footer is on the screen (with the Pinned curtain: only while the
// curtain is open), and stays on its first frame with reduced motion. A picture or a GIF is a plain image.
export function FooterMedia({ url }: { url: string }) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const isVideo = mediaKind(url) === "video";

  useEffect(() => {
    const el = box.current;
    const v = video.current;
    if (!el || !v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let inView = false;
    const covered = () => {
      const curtain = el.closest<HTMLElement>('.footer-curtain[data-curtain="on"]');
      return curtain ? (parseFloat(getComputedStyle(curtain).getPropertyValue("--fc-open")) || 0) <= 0 : false;
    };
    const sync = () => {
      if (inView && !covered()) {
        if (v.paused) void v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    };
    const watch = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    watch.observe(el);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", sync);
    };
  }, [url]);

  return (
    <div ref={box} aria-hidden className="fb-layer">
      {isVideo ? (
        <video
          ref={video}
          src={`${url}#t=0.1`}
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <Img src={url} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  );
}