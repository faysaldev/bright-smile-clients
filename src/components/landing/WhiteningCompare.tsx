"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import after from "@/src/assets/results/teeth-after.webp";
import before from "@/src/assets/results/teeth-before.webp";
import { useReducedMotion } from "@/src/hooks/useReducedMotion";
import { useInView } from "@/src/hooks/useInView";

// The photos have their own caption in the bottom corner, so they are drawn
// taller than the frame to leave it out
const photoClass = "absolute inset-x-0 top-0 h-[122%]";

export default function WhiteningCompare() {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const isInView = useInView(frameRef, 0.45);
  const [position, setPosition] = useState(88);
  const [isTouched, setIsTouched] = useState(false);

  // Slide once by itself to show that it moves
  useEffect(() => {
    if (!isInView || isTouched) return;
    if (reduced) return;
    const timer = setTimeout(() => setPosition(50), 200);
    return () => clearTimeout(timer);
  }, [isInView, isTouched, reduced]);
  const split = reduced && !isTouched ? 50 : position;

  return (
    <section className="section grid items-center gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-[6vw]">
      <div>
        <Eyebrow>Teeth whitening</Eyebrow>
        <h2 className="headline">See the shades side by side.</h2>
        <p className="mt-6 max-w-105 text-lg text-mute">
          Slide the handle to compare the same smile before and after whitening.
          Results vary from person to person.
        </p>
        <Link href="/services" className="site-button mt-8 border border-foreground/25">
          Explore services <Arrow />
        </Link>
      </div>
      <div
        ref={frameRef}
        className="compare panel group relative aspect-[1.32] sm:aspect-[1.6] overflow-hidden select-none"
        style={{ "--position": `${split}%` } as React.CSSProperties}
        data-moving={!isTouched}
      >
        <div className={photoClass}>
          <Image src={after} alt="Teeth after whitening" fill sizes="(min-width: 1024px) 51vw, 90vw" placeholder="blur" className="object-cover" />
        </div>
        <div className="compare-before absolute inset-0">
          <div className={photoClass}>
            <Image src={before} alt="The same teeth before whitening" fill sizes="(min-width: 1024px) 51vw, 90vw" placeholder="blur" className="object-cover" />
          </div>
        </div>
        <span className="absolute top-5 left-5 rounded-full bg-foreground/80 px-4 py-2 text-sm text-white" hidden={split < 28}>Before</span>
        <span className="absolute top-5 right-5 rounded-full bg-foreground/80 px-4 py-2 text-sm text-white" hidden={split > 72}>After</span>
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
          value={split}
          aria-valuetext={`${split}% before, ${100 - split}% after`}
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
