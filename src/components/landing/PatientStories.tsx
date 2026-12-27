"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { Eyebrow } from "@/src/components/site/icons";
import type { PublicTestimonial } from "@/src/lib/publicData";

export default function PatientStories({ stories }: { stories: PublicTestimonial[] }) {
  const [current, setCurrent] = useState(0);
  const index = current % stories.length;
  const { name, role, text, avatar, _id } = stories[index];

  return (
    <section id="stories" aria-label="Patient stories" className="section scroll-mt-16 bg-pale">
      <div className="mx-auto grid max-w-320 items-center gap-8 md:grid-cols-[0.7fr_1.3fr] md:gap-[7vw]">
        <div className="relative aspect-square w-28 overflow-hidden rounded-full bg-foam md:aspect-4/5 md:w-full md:rounded-[45%_45%_1.5rem_1.5rem]">
          {avatar ? (
            <Image key={_id} src={avatar} fill alt="" sizes="(min-width: 768px) 32vw, 112px"
              className="rise object-cover object-[50%_25%]" />
          ) : <Quote aria-hidden="true" className="absolute inset-1/4 size-1/2 text-lagoon" />}
        </div>
        <div>
          <Eyebrow>Patient stories</Eyebrow>
          <div aria-live="polite" aria-atomic="true">
            <figure key={_id} className="rise">
              <blockquote className="my-7 text-[clamp(1.5rem,2.6vw,2.75rem)] leading-[1.18] tracking-[-0.04em]">“{text}”</blockquote>
              <figcaption className="flex flex-col">
                <span className="text-lg font-medium">{name}</span>
                <span className="text-mute">{role}</span>
              </figcaption>
            </figure>
          </div>
          {stories.length > 1 && (
            <div className="story-switch mt-8 flex items-center gap-4">
              <button type="button" aria-label="Previous patient story"
                onClick={() => setCurrent((index + stories.length - 1) % stories.length)}><ArrowLeft size={20} /></button>
              <span className="text-sm tabular-nums">{index + 1} / {stories.length}</span>
              <button type="button" aria-label="Next patient story"
                onClick={() => setCurrent((index + 1) % stories.length)}><ArrowRight size={20} /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
