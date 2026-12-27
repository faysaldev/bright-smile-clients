"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { RotateCcw } from "lucide-react";
import TeethScene, { type CanvasSize } from "@/src/components/landing/TeethScene";
import { getTeethImage, getView } from "@/src/lib/treatments";
import SmileOrbit from "./SmileOrbit";

const DELAY = 380;
const LENGTH = 5200;
const getLayout = ({ ratio }: CanvasSize) => ({ x: 0, y: -.035, scale: Math.min(.78, ratio * .67) });

export default function TreatmentScene({ name }: { name: string }) {
  // Keep the renderer mounted between treatments so the same teeth turn into place.
  const view = getView(name);
  const animation = useRef<{ view: typeof view; start?: number }>({ view });
  useLayoutEffect(() => {
    animation.current = { view };
  }, [name, view]);
  const getFrame = useCallback((time: number) => {
    const clip = animation.current;
    clip.start ??= time;
    const progress = (time - clip.start - DELAY) / LENGTH;
    return { view: clip.view, playing: progress < 1, progress: Math.min(1, Math.max(0, progress)) };
  }, []);

  return (
    <div className="model-stage">
      <SmileOrbit />
      <TeethScene
        replayKey={name}
        getFrame={getFrame}
        getLayout={getLayout}
        fallback={
          <Image
            src={getTeethImage(name)}
            alt=""
            fill
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-contain p-[9%]"
          />
        }
      />
      <button
        type="button"
        onClick={() => { animation.current = { view }; }}
        className="site-button site-button-sm border border-foreground/20 bg-cream/80"
      >
        <RotateCcw aria-hidden="true" size={15} /> Play again
      </button>
    </div>
  );
}
