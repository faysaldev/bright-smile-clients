"use client";

import { useEffect, useRef, useState } from "react";
import type { SmileScene, SmileView } from "./smileScene";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";

export interface TeethFrame {
  view: SmileView;
  /** How far the treatment is, from 0 to 1. */
  progress: number;
}

export interface CanvasSize {
  width: number;
  ratio: number;
}

/**
 * The 3D teeth. `getFrame` is asked before every picture, so the treatment can
 * follow the scroll position or a clock. `fallback` shows if 3D does not work.
 */
export default function TeethScene({
  getFrame,
  getLayout,
  fallback,
}: {
  getFrame: (time: number) => TeethFrame;
  getLayout: (size: CanvasSize) => { x: number; y: number; scale: number };
  fallback: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isBroken, setIsBroken] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let scene: SmileScene | null = null;
    let frame = 0;
    let isVisible = false;
    let isStopped = false;

    const draw = (time: number) => {
      frame = 0;
      const { clientWidth: width, clientHeight: height } = canvas;
      // The canvas has no size for a moment while the page is being left
      if (!scene || !isVisible || document.hidden || !height) return;

      const { view, progress } = getFrame(time);
      scene.setTarget(view, reducedMotion ? 0.72 : progress);
      scene.setLayout(getLayout({ width, ratio: width / height }));
      scene.render(time);
      if (!reducedMotion) schedule();
    };
    const schedule = () => {
      if (!frame && !isStopped) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      if (!canvas.clientHeight) return;
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      schedule();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      scene?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
    };
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      schedule();
    });
    const sizes = new ResizeObserver(resize);

    // The 3D code loads after the text is on screen
    import("./smileScene")
      .then(({ createSmileScene }) => {
        if (isStopped) return;
        scene = createSmileScene(canvas, { still: reducedMotion });
        visibility.observe(canvas);
        sizes.observe(canvas);
        document.addEventListener("visibilitychange", schedule);
        if (!reducedMotion) {
          window.addEventListener("pointermove", onPointer, { passive: true });
        }
        resize();
        canvas.dataset.ready = "true";
      })
      .catch(() => setIsBroken(true));

    return () => {
      isStopped = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [getFrame, getLayout, reducedMotion]);

  if (isBroken) return fallback;

  // A new canvas each time, because a disposed one cannot be drawn on again
  return (
    <canvas
      key={String(reducedMotion)}
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  );
}
