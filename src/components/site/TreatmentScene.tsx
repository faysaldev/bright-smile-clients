"use client";

import { useCallback, useRef } from "react";
import Image from "next/image";
import TeethScene, { type CanvasSize } from "@/src/components/landing/TeethScene";
import { getTeethImage, getView } from "@/src/lib/treatments";

const DELAY = 500;
const LENGTH = 5200;

const getLayout = ({ ratio }: CanvasSize) => ({ x: 0, y: 0, scale: Math.min(0.82, ratio * 0.82) });

/** Shows one treatment on the 3D teeth. `name` decides which one. */
export default function TreatmentScene({ name }: { name: string }) {
  const startedAt = useRef<number | null>(null);
  const getFrame = useCallback(
    (time: number) => {
      startedAt.current ??= time;
      const progress = (time - startedAt.current - DELAY) / LENGTH;
      return { view: getView(name), progress: Math.min(1, Math.max(0, progress)) };
    },
    [name],
  );

  return (
    <div className="relative min-h-90 lg:min-h-150">
      <TeethScene
        getFrame={getFrame}
        getLayout={getLayout}
        fallback={
          <Image
            src={getTeethImage(name)}
            alt=""
            fill
            sizes="(min-width: 1024px) 45vw, 90vw"
            className="object-contain"
          />
        }
      />
      <button
        type="button"
        onClick={() => {
          startedAt.current = null;
        }}
        className="site-button site-button-sm absolute right-0 bottom-4 bg-white/14 motion-reduce:hidden"
      >
        Play again
      </button>
    </div>
  );
}
