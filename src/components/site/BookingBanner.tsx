"use client";

import { useRef } from "react";
import BookLink from "./BookLink";
import { useInView } from "@/src/hooks/useInView";
import { cn } from "@/src/lib/utils";

// Upper front teeth, in the order you see them in a smile
const TEETH = [62, 66, 74, 70, 84, 106, 106, 84, 70, 74, 66, 62];

/** The last section of a page. `teeth` is the colour of the section above. */
export default function BookingBanner({
  title = "Pick a time and you are in.",
  teeth = "bg-white",
}: {
  title?: string;
  teeth?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const isIn = useInView(ref, 0.15);

  return (
    <section ref={ref} className="bg-accent text-white">
      <div aria-hidden="true" className="flex gap-1 overflow-hidden px-1.5">
        {TEETH.map((width, index) => (
          <span
            key={index}
            className={cn("edge-tooth", teeth, isIn && "edge-tooth-in")}
            style={{
              flexGrow: width,
              transitionDelay: `${Math.abs(index - 5.5) * 45}ms`,
            }}
          />
        ))}
      </div>
      <div className="gutter flex flex-wrap items-end justify-between gap-8 pt-16 pb-20 lg:pb-24">
        <div className="max-w-3xl space-y-4">
          <h2 className="display">{title}</h2>
          <p className="lead">Free to book. The clinic confirms by email.</p>
        </div>
        <BookLink className="site-button bg-white text-accent">
          Book an appointment
        </BookLink>
      </div>
    </section>
  );
}
