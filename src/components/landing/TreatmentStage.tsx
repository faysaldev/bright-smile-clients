"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import BookLink from "@/src/components/site/BookLink";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getTeethImage, getView } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";
import TeethScene from "./TeethScene";

const getLayout = () => ({ x: 0, y: 0, scale: 0.94 });

export default function TreatmentStage({
  treatments,
}: {
  treatments: PublicService[];
}) {
  const [active, setActive] = useState(0);
  const [replay, setReplay] = useState(0);
  const current = treatments[active];
  const name = `${current.slug} ${current.title}`;

  return (
    <section className="section bg-foreground text-white">
      <h2 className="headline">Watch what we do before we do it</h2>
      <div className="mt-10 grid items-center gap-10 lg:grid-cols-2">
        <ul className="max-lg:order-2">
          {treatments.map((treatment, index) => {
            const isOpen = index === active;
            return (
              <li key={treatment._id} className="border-t border-white/22">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`treatment-${index}`}
                    onClick={() => {
                      setActive(index);
                      setReplay(replay + 1);
                    }}
                    className={cn(
                      "headline-sm min-h-18 w-full rounded-lg py-4 text-left text-[clamp(1.5rem,2.6vw,2.25rem)] transition-opacity duration-300",
                      !isOpen && "opacity-65 hover:opacity-100",
                    )}
                  >
                    {treatment.title}
                  </button>
                </h3>
                <div id={`treatment-${index}`} className={cn("fold -mx-1", isOpen && "fold-open")}>
                  <div inert={!isOpen}>
                    <div className="flex flex-col gap-4 px-1 pb-7">
                      <p className="max-w-110">{getSummary(treatment.description)}</p>
                      <p className="lead font-semibold">
                        {treatment.priceRange}{" "}
                        <span className="font-normal text-mist">{treatment.duration}</span>
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <BookLink
                          serviceId={treatment._id}
                          className="site-button site-button-sm bg-white text-foreground"
                        >
                          Book this treatment
                        </BookLink>
                        <Link
                          href={`/services/${treatment.slug}`}
                          aria-label={`Read more about ${treatment.title}`}
                          className="site-button site-button-sm bg-white/14"
                        >
                          Read more
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="panel relative aspect-square overflow-hidden bg-accent">
          <TeethScene
            view={getView(name)}
            replay={replay}
            getLayout={getLayout}
            fallback={
              <Image
                src={getTeethImage(name)}
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain p-[6%]"
              />
            }
          />
          <button
            type="button"
            onClick={() => setReplay(replay + 1)}
            className="site-button site-button-sm absolute bottom-5 left-5 bg-white text-foreground outline-white"
          >
            Play again
          </button>
        </div>
      </div>
    </section>
  );
}
