"use client";

import { type RefObject, useEffect, useRef } from "react";
import type { SmileScene, SmileView } from "./smileScene";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";

/**
 * Draws the teeth behind the hero and treatments. It reads the scroll position
 * of every [data-view] element in the stage and shows the one on screen.
 */
export default function SmileCanvas({
  stageRef,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let scene: SmileScene | null = null;
    let frame = 0;
    let isVisible = true;
    let isStopped = false;
    const views = [...stage.querySelectorAll<HTMLElement>("[data-view]")];

    // Each text fades as it leaves, so it never slides across the teeth
    const fadeCopy = (height: number) => {
      for (const view of views) {
        const copy = view.querySelector<HTMLElement>("[data-copy]");
        if (!copy) continue;
        const left = 1 - view.getBoundingClientRect().bottom / height;
        copy.style.opacity = String(Math.min(1, Math.max(0, 1 - left / 0.14)));
      }
    };

    const updateTarget = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      const middle = height / 2;
      fadeCopy(height);
      const active =
        views.find((view) => {
          const rect = view.getBoundingClientRect();
          return rect.top <= middle && rect.bottom > middle;
        }) ?? (stage.getBoundingClientRect().top > 0 ? views[0] : views.at(-1)!);
      const rect = active.getBoundingClientRect();
      const view = active.dataset.view as SmileView;
      const progress =
        (height * 0.35 - rect.top) / (rect.height - height + height * 0.7);
      scene!.setTarget(
        view,
        reducedMotion ? 0.4 : Math.min(1, Math.max(0, progress)),
      );

      const isWide = width >= 1024;
      const fit = Math.min(1, (width / height) * (isWide ? 0.625 : 1.12));
      // Narrower screens push the model further right, clear of the text
      const push = Math.min(1, Math.max(0, (1440 - width) / 416)) * 0.06;
      if (view === "hero") {
        scene!.setLayout(
          isWide
            ? { x: 0.28 + push, y: 0.06, scale: fit * 1.28 }
            : { x: 0, y: 0.25, scale: fit * 1.1 },
        );
      } else {
        const isCloseUp = view === "implant" || view === "rootCanal";
        scene!.setLayout(
          isWide
            ? { x: (isCloseUp ? 0.25 : 0.22) + push, y: 0.02, scale: fit }
            : { x: 0, y: -0.17, scale: fit },
        );
      }
    };

    const draw = (time: number) => {
      frame = 0;
      if (!scene || !isVisible || document.hidden) return;
      // The canvas has no size for a moment while the page is being left
      if (!canvas.clientHeight) return;
      updateTarget();
      scene.render(time);
      // With reduced motion, only scrolling and resizing draw a new frame
      if (!reducedMotion) schedule();
    };
    const schedule = () => {
      if (!frame && !isStopped) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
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
        visibility.observe(stage);
        sizes.observe(canvas);
        document.addEventListener("visibilitychange", schedule);
        if (reducedMotion) {
          window.addEventListener("scroll", schedule, { passive: true });
        } else {
          window.addEventListener("pointermove", onPointer, { passive: true });
        }
        resize();
        canvas.dataset.ready = "true";
      })
      .catch(() => {
        // No 3D support: the page stays readable on its plain background
      });

    return () => {
      isStopped = true;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
    };
  }, [stageRef, reducedMotion]);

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
