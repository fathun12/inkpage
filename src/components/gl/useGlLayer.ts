"use client";

import { useEffect, useRef } from "react";
import { createColors, type Colors } from "@/lib/gl/colors";
import { watchSize, watchVisible } from "@/lib/gl/observe";
import { bumpRects, subscribePointer, trackRect, type PointerHandlers } from "@/lib/gl/pointer";
import { getQuality, onQuality, run, stop } from "@/lib/gl/scheduler";

// The shared body of every WebGL animation. It makes the context, keeps the canvas at the right size, sleeps when
// the layer is off the screen, shares one animation loop and one set of pointer listeners with all other layers,
// survives a lost context, and cleans up. An animation only brings its shaders and its logic (a GlSpec).

export type GlView = {
  // Size of the layer in CSS pixels.
  width: number;
  height: number;
  // Canvas pixels per CSS pixel (includes the quality chosen by the page speed).
  ratio: number;
};

export type GlContext = {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  root: HTMLElement;
  view: GlView;
  reduced: boolean;
  colors: Colors;
  // Box of the layer on the screen (cached; cheap to call on every pointer move).
  rect: () => DOMRect;
  // Ask for frames.
  wake: () => void;
};

export type GlLayer = {
  // One frame. Return true to keep the loop running, false to sleep until wake() is called.
  tick: (now: number, dt: number) => boolean;
  // The canvas changed size: rebuild what depends on it (the hook calls draw() right after).
  resize: () => void;
  // The settings changed: rebuild what depends on them. Optional.
  update?: () => void;
  // Draw one frame now.
  draw: () => void;
  pointer?: PointerHandlers;
  dispose: () => void;
};

export type GlSpec<S> = {
  create: (cx: GlContext, get: () => S) => Promise<GlLayer | null> | GlLayer | null;
  // Canvas pixels per CSS pixel before the page speed is counted. Default: the device ratio, at most 2.
  ratio?: (settings: S) => number;
};

// A canvas never gets more pixels than this (a 4K screen at 200% would be 8 million). Never below 1 pixel per CSS pixel.
const MAX_PIXELS = 6_000_000;

const ATTRIBUTES: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false,
  depth: false,
  stencil: false,
};

// spec must be a constant (made once, outside the component).
export function useGlLayer<S>(settings: S, spec: GlSpec<S>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  const refreshRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const gl = canvas.getContext("webgl2", ATTRIBUTES);
    if (!gl) return;

    const get = () => settingsRef.current;
    const view: GlView = { width: 1, height: 1, ratio: 1 };
    let layer: GlLayer | null = null;
    let unPointer: (() => void) | null = null;
    let visible = true;
    let alive = true;

    const tick = (now: number, dt: number): boolean => (layer && visible ? layer.tick(now, dt) : false);
    const wake = () => {
      if (layer && visible) run(tick);
    };

    // Sets the size of the canvas. measure = read the size of the layer from the page (otherwise use the last one).
    // Returns true when something changed.
    const fit = (measure: boolean): boolean => {
      const width = measure ? Math.max(1, root.clientWidth) : view.width;
      const height = measure ? Math.max(1, root.clientHeight) : view.height;
      const base = spec.ratio ? spec.ratio(get()) : Math.min(window.devicePixelRatio || 1, 2);
      const cap = Math.max(1, Math.sqrt(MAX_PIXELS / (width * height)));
      const ratio = Math.max(0.25, Math.min(base, cap) * getQuality());
      const cw = Math.max(1, Math.round(width * ratio));
      const ch = Math.max(1, Math.round(height * ratio));
      const same = cw === canvas.width && ch === canvas.height && width === view.width && height === view.height;
      view.width = width;
      view.height = height;
      if (cw !== canvas.width || ch !== canvas.height) {
        canvas.width = cw;
        canvas.height = ch;
      }
      view.ratio = canvas.width / width;
      return !same;
    };

    const cx: GlContext = {
      gl,
      canvas,
      root,
      view,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      colors: createColors(root),
      rect: trackRect(root),
      wake,
    };

    const drop = () => {
      stop(tick);
      unPointer?.();
      unPointer = null;
      const old = layer;
      layer = null;
      old?.dispose();
    };

    const boot = () => {
      fit(true);
      let made: Promise<GlLayer | null> | GlLayer | null;
      try {
        made = spec.create(cx, get);
      } catch {
        made = null;
      }
      void Promise.resolve(made)
        .catch(() => null)
        .then((next) => {
          if (!alive || gl.isContextLost()) {
            next?.dispose();
            return;
          }
          if (!next) return;
          layer = next;
          if (next.pointer) unPointer = subscribePointer(next.pointer);
          fit(true);
          next.resize();
          next.draw();
          wake();
        });
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      drop();
    };
    const onRestored = () => {
      if (alive) boot();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    const stopSize = watchSize(root, () => {
      if (!layer) return;
      bumpRects();
      fit(true);
      layer.resize();
      layer.draw();
      wake();
    });
    const stopSeen = watchVisible(root, (isVisible) => {
      visible = isVisible;
      if (isVisible) wake();
    });
    const stopQuality = onQuality(() => {
      if (layer && fit(false)) {
        layer.resize();
        layer.draw();
        wake();
      }
    });

    // Called after every render of the component: new settings reach the running layer here.
    refreshRef.current = () => {
      if (!layer) return;
      cx.colors.refresh();
      if (fit(false)) layer.resize();
      layer.update?.();
      layer.draw();
      wake();
    };

    boot();

    return () => {
      alive = false;
      refreshRef.current = null;
      stopSize();
      stopSeen();
      stopQuality();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      drop();
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [spec]);

  useEffect(() => {
    settingsRef.current = settings;
    refreshRef.current?.();
  });

  return { rootRef, canvasRef };
}