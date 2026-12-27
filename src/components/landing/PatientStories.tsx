"use client";

import { useState } from "react";
import Image from "next/image";
import type { PublicTestimonial } from "@/src/lib/publicData";
import { getSummary } from "@/src/lib/treatments";

const MAX_STORIES = 5;

export default function PatientStories({ stories: all }: { stories: PublicTestimonial[] }) {
  const stories = all.slice(0, MAX_STORIES);
  const [active, setActive] = useState(0);
  const story = stories[active];

  return (
    <section
      aria-label="What patients say"
      className="section grid items-center gap-x-18 gap-y-12 bg-seafoam lg:grid-cols-2"
    >
      <figure aria-live="polite" className="flex flex-col gap-8 lg:min-h-88 lg:justify-center">
        <blockquote
          key={story._id}
          className="rise text-[clamp(1.625rem,2.7vw,2.5rem)] leading-[1.14] font-semibold tracking-[-0.03em] text-pretty"
        >
          “{getSummary(story.text)}”
        </blockquote>
        <figcaption>
          <strong className="font-semibold">{story.name}</strong>
          <br />
          {story.role}
        </figcaption>
      </figure>
      {stories.length > 1 && (
        <div className="flex h-75 gap-3 lg:h-110">
          {stories.map((item, index) => (
            <button
              key={item._id}
              type="button"
              aria-label={`Read what ${item.name} says`}
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className="photo-row relative min-w-11 basis-0 overflow-hidden rounded-3xl bg-foreground text-2xl font-semibold text-white"
              style={{ flexGrow: index === active ? 3 : 1 }}
            >
              {item.avatar ? (
                <Image
                  src={item.avatar}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 30vw, 60vw"
                  className="object-cover object-[55%_20%]"
                />
              ) : (
                item.name[0]
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
