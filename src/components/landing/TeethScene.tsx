"use client";

import { useEffect, useRef, useState } from "react";
import type { SmileScene, SmileView } from "./smileScene";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";

const PLAY_DELAY = 500;
const PLAY_TIME = 5200;

type GetLayout = (size: { width: number; ratio: number }) => {
  x: number;
  y: number;
  scale: number;
};

/**
 * The 3D teeth. Plays the treatment once when it comes on screen, and again
 * when `view` or `replay` changes. `fallback` shows if 3D does not work.
 */
export default function TeethScene({
  view,
  replay = 0,
  getLayout,
  fallback,
}: {
  view: SmileView;
  replay?: number;
  getLayout: GetLayout;
  fallback: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const play = useRef<{ view: SmileView; startedAt: number | null }>({
    view,
    startedAt: null,
  });
  const redraw = useRef(() => {});
  const [isBroken, setIsBroken] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    play.current = { view, startedAt: null };
    redraw.current();
  }, [view, replay]);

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

      const current = play.current;
      current.startedAt ??= time;
      const progress = (time - current.startedAt - PLAY_DELAY) / PLAY_TIME;
      scene.setTarget(
        current.view,
        reducedMotion ? 0.72 : Math.min(1, Math.max(0, progress)),
      );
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
        redraw.current = schedule;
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
      redraw.current = () => {};
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [getLayout, reducedMotion]);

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
