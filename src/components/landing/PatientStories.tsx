"use client";

import { useState } from "react";
import Image from "next/image";
import type { HomeTestimonial } from "@/src/lib/homeData";
import { cn } from "@/src/lib/utils";

export default function PatientStories({
  stories: all,
}: {
  stories: HomeTestimonial[];
}) {
  const stories = all.slice(0, 6);
  const [active, setActive] = useState(0);

  return (
    <section className="px-6 lg:px-16 py-20 lg:py-24">
      <h2 className="heading-4">What patients tell us</h2>
      {/* All quotes share one grid cell, so the height never jumps */}
      <div className="grid mt-10 lg:mt-16" aria-live="polite">
        {stories.map((story, index) => (
          <blockquote
            key={story._id}
            inert={index !== active}
            className={cn("story max-w-5xl", index === active && "story-active")}
          >
            <p className="text-2xl lg:text-4xl font-medium tracking-tight text-pretty">
              “{story.text}”
            </p>
          </blockquote>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-10 lg:mt-16">
        {stories.map((story, index) => (
          <button
            key={story._id}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={cn(
              "flex items-center gap-3 rounded-2xl p-3 pr-6 text-left transition-colors duration-300 active:scale-[0.98]",
              index === active ? "bg-secondary" : "hover:bg-muted",
            )}
          >
            {story.avatar && (
              <span className="relative size-12 overflow-hidden rounded-xl">
                <Image src={story.avatar} alt="" fill sizes="48px" className="object-cover" />
              </span>
            )}
            <span>
              <span className="block body-1">{story.name}</span>
              {story.role && (
                <span className="block caption-2 text-muted-foreground">
                  {story.role}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
