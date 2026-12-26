"use client";

import { useRef } from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import SmileCanvas from "./SmileCanvas";
import type { SmileView } from "./smileScene";
import { useOpenings } from "@/src/hooks/useOpenings";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import type { HomeDoctor, HomeService } from "@/src/lib/homeData";
import {
  resetBooking,
  setService,
} from "@/src/redux/features/booking/bookingSlice";

const VIEWS: [SmileView, RegExp][] = [
  ["whitening", /whiten|bleach/i],
  ["aligners", /align|ortho|brace|invisalign/i],
  ["implant", /implant/i],
  ["rootCanal", /root|endodont/i],
];
const MAX_TREATMENTS = 5;

/** Treatments we can show in 3D come first. */
const getTreatments = (services: HomeService[]) =>
  services
    .map((service) => {
      const found = VIEWS.findIndex(([, pattern]) =>
        pattern.test(`${service.slug} ${service.title}`),
      );
      return {
        service,
        order: found === -1 ? VIEWS.length : found,
        view: found === -1 ? ("general" as const) : VIEWS[found][0],
      };
    })
    .sort((a, b) => a.order - b.order)
    .slice(0, MAX_TREATMENTS);

/** The first sentences, up to about two lines. */
const getSummary = (text: string) => {
  const sentences = text.split(/(?<=[.!?])\s*(?=[A-Z])/);
  let summary = sentences[0];
  for (const sentence of sentences.slice(1)) {
    if (summary.length + sentence.length > 170) break;
    summary += ` ${sentence}`;
  }
  return summary;
};

function NextOpening({ doctors }: { doctors: HomeDoctor[] }) {
  const { day, slots, isSearching } = useOpenings(doctors[0]);
  if (!day && !isSearching) return null;
  return (
    <p className="body-3 min-h-12 text-white/85">
      {day && (
        <span className="animate-in fade-in duration-500">
          Next free time with {doctors[0].name}:
          <br />
          <span className="font-semibold text-white">
            {formatAppointmentDay(day)}, {slots[0]}
          </span>
        </span>
      )}
    </p>
  );
}

export default function SmileStage({
  services,
  doctors,
}: {
  services: HomeService[];
  doctors: HomeDoctor[];
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const treatments = getTreatments(services);

  const chooseService = (id: string) => {
    dispatch(resetBooking());
    dispatch(setService(id));
  };

  return (
    <div ref={stageRef} className="relative bg-accent text-white">
      <div className="absolute inset-0">
        <div className="sticky top-0 h-svh overflow-hidden">
          <SmileCanvas stageRef={stageRef} />
        </div>
      </div>

      <section
        data-view="hero"
        className="relative h-svh min-h-160 px-6 lg:px-16 pt-28 pb-12 lg:pt-40 lg:pb-16 flex flex-col lg:justify-between gap-6"
      >
        <div className="hero-copy max-w-[680px] space-y-6">
          <h1 className="heading-1">
            <span className="block">See the dentist,</span>
            <span className="block">not the waiting room.</span>
          </h1>
          <p className="title-1 max-w-md text-white/90 text-pretty">
            Pick a time online, get your serial number, and follow the queue
            live from your phone.
          </p>
          <Link href="/booking" className="landing-button bg-white text-accent">
            Book an appointment
          </Link>
        </div>
        <div className="hidden lg:block">
          <NextOpening doctors={doctors} />
        </div>
      </section>

      {treatments.length > 0 && (
        <section aria-label="Treatments" className="relative">
          {treatments.map(({ service, view }) => (
            <article key={service._id} data-view={view} className="h-[190svh]">
              <div className="sticky top-0 h-svh px-6 lg:px-16 pt-24 pb-10 lg:py-24 flex flex-col justify-end lg:justify-center">
                <div
                  data-copy
                  className="max-w-md lg:max-w-sm xl:max-w-md space-y-4 lg:space-y-6 focus-within:opacity-100!"
                >
                  <h2 className="heading-2">{service.title}</h2>
                  <p className="text-base lg:text-lg lg:font-medium text-white/90 text-pretty">
                    {getSummary(service.description)}
                  </p>
                  <dl className="flex gap-10">
                    {service.priceRange && (
                      <div>
                        <dt className="caption-2 text-white/80">Price</dt>
                        <dd className="title-1">{service.priceRange}</dd>
                      </div>
                    )}
                    {service.duration && (
                      <div>
                        <dt className="caption-2 text-white/80">Time</dt>
                        <dd className="title-1">{service.duration}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Link
                      href="/booking"
                      onClick={() => chooseService(service._id)}
                      className="landing-button bg-white text-accent"
                    >
                      Book this treatment
                    </Link>
                    <Link
                      href={`/services/${service.slug}`}
                      aria-label={`Read more about ${service.title}`}
                      className="landing-link"
                    >
                      Read more
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
