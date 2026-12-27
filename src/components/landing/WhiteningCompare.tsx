"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Eyebrow } from "@/src/components/site/icons";
import after from "@/src/assets/results/teeth-after.png";
import before from "@/src/assets/results/teeth-before.png";
import { useInView } from "@/src/hooks/useInView";

// The photos have their own caption in the bottom corner, so they are drawn
// taller than the frame to leave it out
const photoClass = "absolute inset-x-0 top-0 h-[122%]";

export default function WhiteningCompare() {
  const frameRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(frameRef, 0.45);
  const [position, setPosition] = useState(88);
  const [isTouched, setIsTouched] = useState(false);

  // Slide once by itself to show that it moves
  useEffect(() => {
    if (!isInView || isTouched) return;
    const timer = setTimeout(() => setPosition(50), 200);
    return () => clearTimeout(timer);
  }, [isInView, isTouched]);

  return (
    <section className="section">
      <Eyebrow className="justify-center">Teeth whitening</Eyebrow>
      <h2 className="headline text-center">Drag to see the change</h2>
      <p className="mt-4 mb-12 text-center text-mute">
        Before is on the left, after on the right. Your result depends on your own teeth.
      </p>
      <div
        ref={frameRef}
        className="compare panel group relative aspect-4/5 sm:aspect-[2.2/1] overflow-hidden select-none"
        style={{ "--position": `${position}%` } as React.CSSProperties}
        data-moving={!isTouched}
      >
        <div className={photoClass}>
          <Image src={after} alt="Teeth after whitening" fill sizes="100vw" placeholder="blur" className="object-cover" />
        </div>
        <div className="compare-before absolute inset-0">
          <div className={photoClass}>
            <Image src={before} alt="The same teeth before whitening" fill sizes="100vw" placeholder="blur" className="object-cover" />
          </div>
        </div>
        <div className="compare-line pointer-events-none absolute inset-0">
          <div className="absolute inset-y-0 left-0 w-1 -translate-x-1/2 bg-white" />
          <div className="absolute left-0 top-1/2 size-14 -translate-1/2 rounded-full bg-white text-accent flex items-center justify-center group-has-focus-visible:ring-4 ring-accent">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 8l-6 6 6 6M18 8l6 6-6 6" />
            </svg>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label="Compare before and after"
          onChange={(e) => {
            setIsTouched(true);
            setPosition(Number(e.target.value));
          }}
          className="compare-input absolute inset-0 size-full cursor-ew-resize opacity-0"
        />
      </div>
    </section>
  );
}
