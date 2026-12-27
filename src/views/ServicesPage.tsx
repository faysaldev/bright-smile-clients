"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import patient from "@/src/assets/photos/shade-match.webp";
import { useMediaQuery } from "@/src/hooks/useMediaQuery";
import TreatmentIcon from "@/src/components/landing/TreatmentIcon";
import BookLink from "@/src/components/site/BookLink";
import { Eyebrow } from "@/src/components/site/icons";
import PageTitle from "@/src/components/site/PageTitle";
import TreatmentScene from "@/src/components/site/TreatmentScene";
import type { PublicService } from "@/src/lib/publicData";
import { getSummary, getView } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";

export default function ServicesPage({ services }: { services: PublicService[] }) {
  const showModel = useMediaQuery("(min-width: 64rem)");
  const [active, setActive] = useState(0);
  const preview = services[active] ?? services[0];
  return (
    <div className="landing">
      <section className="page-top lagoon-light grid gap-x-[6vw] gap-y-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="lg:col-start-1">
          <Eyebrow>Our services</Eyebrow>
          <PageTitle accent="clear prices.">Dental care,</PageTitle>
          <p className="lead page-enter mt-5 max-w-115 text-mute">
            Compare treatment times and price ranges. Your dentist will confirm the cost before you decide.
          </p>
        </div>
        {preview ? (
          <>
            <ul className="page-enter divide-y divide-foreground/20 border-y border-foreground/20 lg:col-start-1">
              {services.map((service, index) => {
                const name = service.slug + " " + service.title;
                const selected = service === preview;
                return (
                  <li key={service._id}>
                    <Link
                      href={`/services/${service.slug}`}
                      onPointerMove={(event) => {
                        // A stationary cursor can enter a different row while the page scrolls.
                        if (!selected && event.pointerType === "mouse") setActive(index);
                      }}
                      onFocus={() => setActive(index)}
                      className="group flex items-start lg:items-center gap-3 py-4 sm:gap-5 lg:py-5"
                    >
                      <TreatmentIcon view={getView(name)} />
                      <div className="flex-1">
                        <h2 className="text-xl leading-tight font-medium tracking-tight transition-colors group-hover:text-accent sm:text-2xl">{service.title}</h2>
                        <div className="mt-1 flex flex-wrap gap-x-5 text-sm text-mute">
                          <span>{service.priceRange}</span><span>{service.duration}</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-mute lg:hidden">{getSummary(service.description)}</p>
                      </div>
                      <span className={cn("grid size-11 shrink-0 place-items-center rounded-full border border-foreground/20 transition-colors",
                        selected && "lg:border-accent lg:bg-accent lg:text-white")}>
                        <ArrowUpRight size={20} aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="hidden self-center lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block">
              {showModel ? <TreatmentScene name={preview.slug + " " + preview.title} /> : <div className="model-stage" />}
              <div className="mx-auto mt-7 grid max-w-110 text-center">
                {services.map((service) => (
                  <div key={service._id} aria-hidden={service !== preview}
                    className="col-start-1 row-start-1 transition-[opacity,translate] duration-300 ease-out-quint aria-hidden:translate-y-2 aria-hidden:opacity-0 aria-hidden:pointer-events-none">
                    <p className="text-xl font-medium tracking-tight">{service.title}</p>
                    <p className="mt-2 text-mute">{getSummary(service.description)}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : <p className="lead">Treatments are unavailable. Please try again later or <Link className="underline" href="/contact">contact the clinic</Link>.</p>}
      </section>
      <section className="section grid items-center gap-9 bg-pale lg:grid-cols-2 lg:gap-[7vw]">
        <div className="page-image aspect-[1.55]">
          <Image src={patient} fill alt="Comparing a tooth shade with a patient’s smile" sizes="(min-width:1024px) 42vw,90vw" className="object-cover" />
        </div>
        <div className="flex flex-col items-start gap-6">
          <h2 className="headline">Not sure what you need?</h2>
          <p className="lead max-w-110 text-mute">
            Tell us what’s bothering you. We’ll help you choose a visit and explain your options.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="site-button bg-foreground text-white">Ask the team <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <BookLink className="site-button border border-foreground/25">Book an appointment</BookLink>
          </div>
        </div>
      </section>
    </div>
  );
}
