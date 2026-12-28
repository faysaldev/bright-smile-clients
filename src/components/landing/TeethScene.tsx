"use client";

import { useEffect, useRef, useState } from "react";
import type { SmileScene, SmileView } from "./smileScene";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";

export interface TeethFrame {
  view: SmileView;
  rotation?: number;
  /** True while a timed treatment is still playing. */
  playing?: boolean;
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
  scrollDriven = false,
  replayKey,
}: {
  scrollDriven?: boolean;
  replayKey?: string;
  getFrame: (time: number) => TeethFrame;
  getLayout: (size: CanvasSize) => { x: number; y: number; scale: number };
  fallback: React.ReactNode;
}) {
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => { redraw.current?.(); }, [replayKey]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "broken">("loading");
  const isBroken = status === "broken";
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isBroken) return;

    let scene: SmileScene | null = null;
    let frame = 0;
    let isVisible = false;
    let isStopped = false;
    let lastInput = 0;
    let startedAt: number | undefined;
    let revealed = false;
    // Only render continuously during movement or playback. Give
    // the damped camera and the delayed teeth time to settle after input.
    const wake = () => {
      if (!isVisible || document.hidden) return;
      lastInput = performance.now();
      schedule();
    };
    redraw.current = wake;
    const lost = () => setStatus("broken");

    const draw = (time: number) => {
      frame = 0;
      if (!scene || !isVisible || document.hidden) return;
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;

      const { view, progress, rotation, playing } = getFrame(time);
      scene.setTarget(view, reducedMotion ? 0.72 : progress, rotation);
      scene.setLayout(getLayout({ width, ratio: width / height }));
      scene.render(time);
      if (playing) lastInput = time;
      startedAt ??= time;
      // The opening frame is transparent. Keep the image until the teeth arrive.
      if (!revealed && (reducedMotion || time - startedAt >= 180)) {
        revealed = true;
        setStatus("ready");
      }
      if (!reducedMotion && (time - startedAt < 2000 || time - lastInput < 1200)) schedule();
    };
    const schedule = () => {
      if (!frame && !isStopped) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      if (!canvas.clientHeight) return;
      scene?.resize(canvas.clientWidth, canvas.clientHeight);
      wake();
    };
    const onPointer = (event: PointerEvent) => {
      if (!isVisible) return;
      if (event.pointerType !== "mouse") {
        if (scrollDriven) wake();
        return;
      }
      scene?.setPointer(
        (event.clientX / window.innerWidth) * 2 - 1,
        (event.clientY / window.innerHeight) * 2 - 1,
      );
      wake();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      wake();
    });
    const sizes = new ResizeObserver(resize);

    // The 3D code loads after the text is on screen
    import("./smileScene")
      .then(({ createSmileScene }) => {
        if (isStopped) return;
        scene = createSmileScene(canvas, { still: reducedMotion });
        visibility.observe(canvas);
        sizes.observe(canvas);
        canvas.addEventListener("webglcontextlost", lost);
        document.addEventListener("visibilitychange", wake);
        if (scrollDriven) {
          window.addEventListener("scroll", wake, { passive: true });
          window.addEventListener("keydown", wake);
        }
        window.addEventListener("click", wake);
        if (!reducedMotion) {
          window.addEventListener("pointermove", onPointer, { passive: true });
        }
        resize();
      })
      .catch(() => setStatus("broken"));

    return () => {
      isStopped = true;
      redraw.current = null;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("keydown", wake);
      window.removeEventListener("click", wake);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [getFrame, getLayout, isBroken, reducedMotion, scrollDriven]);

  if (isBroken) return fallback;

  // A new canvas each time, because a disposed one cannot be drawn on again
  return (
    <>
      <canvas
        key={String(reducedMotion)}
        ref={canvasRef}
        data-ready={status === "ready" || undefined}
        aria-hidden="true"
        className="absolute inset-0 size-full"
      />
      {status === "loading" && fallback}
    </>
  );
}
