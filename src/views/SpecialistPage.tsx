"use client";

import { useState } from "react";
import Image from "next/image";
import BookingBanner from "@/src/components/site/BookingBanner";
import BookLink from "@/src/components/site/BookLink";
import PageSweep from "@/src/components/site/PageSweep";
import type { PublicDoctor } from "@/src/lib/publicData";
import { countOf } from "@/src/lib/utils";

export default function SpecialistPage({ doctors }: { doctors: PublicDoctor[] }) {
  const [active, setActive] = useState(0);
  const doctor = doctors[active];
  const facts: [string, string[]][] = doctor
    ? [
        ["Specialty", [doctor.specialty]],
        ["Experience", doctor.experience ? [doctor.experience] : []],
        ["Education", doctor.education ?? []],
      ]
    : [];

  return (
    <>
      <section className="page-top relative isolate">
        <PageSweep />
        <h1 className="display max-w-225">
          {doctors.length > 0 && `${countOf(doctors.length, "dentist")}. `}
          You choose who you see.
        </h1>
        {doctor ? (
          <>
            <div className="mt-12 flex h-105 gap-3 overflow-x-auto lg:h-150 lg:gap-4">
              {doctors.map((item, index) => (
                <button
                  key={item._id}
                  type="button"
                  aria-label={`${item.name}, ${item.role}`}
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                  className="photo-row panel relative min-w-14 basis-0 overflow-hidden bg-foreground text-left text-white -outline-offset-4! lg:min-w-50"
                  style={{ flexGrow: index === active ? 2.2 : 1 }}
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      priority={index === 0}
                      sizes="(min-width: 1024px) 50vw, 60vw"
                      className="object-cover object-[50%_20%]"
                    />
                  )}
                  <span className="absolute inset-x-3 bottom-3 hidden rounded-[18px] bg-foreground p-5 lg:block">
                    <span className="subhead block">{item.name}</span>
                    <span className="mt-1 block text-[0.9375rem] text-mist">{item.role}</span>
                  </span>
                </button>
              ))}
            </div>
            <div key={doctor._id} aria-live="polite" className="rise two-columns mt-12">
              <div className="flex flex-col items-start gap-6">
                <div>
                  <h2 className="headline">{doctor.name}</h2>
                  <p className="mt-2 text-mute lg:hidden">{doctor.role}</p>
                </div>
                <p className="lead">{doctor.bio}</p>
                <BookLink doctorId={doctor._id} className="site-button bg-accent text-white">
                  Book with this dentist
                </BookLink>
              </div>
              <dl className="self-start border-b border-line">
                {facts.map(
                  ([label, values]) =>
                    values.length > 0 && (
                      <div key={label} className="flex justify-between gap-6 border-t border-line py-4.5">
                        <dt className="text-mute">{label}</dt>
                        <dd className="space-y-2 text-right font-semibold">
                          {values.map((value) => (
                            <span key={value} className="block text-balance">{value}</span>
                          ))}
                        </dd>
                      </div>
                    ),
                )}
              </dl>
            </div>
          </>
        ) : (
          <p className="lead mt-8">
            The list is not available right now. Please try again in a few
            minutes.
          </p>
        )}
      </section>
      <BookingBanner />
    </>
  );
}
