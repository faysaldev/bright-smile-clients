"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Check, GraduationCap, Stethoscope, Award, UserRound } from "lucide-react";
import BookLink from "@/src/components/site/BookLink";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageTitle from "@/src/components/site/PageTitle";
import { Eyebrow } from "@/src/components/site/icons";
import type { PublicDoctor } from "@/src/lib/publicData";
import { cn } from "@/src/lib/utils";

function Portrait({ doctor, small = false }: { doctor: PublicDoctor; small?: boolean }) {
  return doctor.image ? (
    <Image src={doctor.image} alt="" fill priority={!small}
      sizes={small ? "48px" : "(min-width:1024px) 42vw, 90vw"}
      className="object-cover object-[50%_20%]" />
  ) : <UserRound className="m-auto size-1/2 text-accent" aria-hidden="true" />;
}

export default function SpecialistPage({ doctors }: { doctors: PublicDoctor[] }) {
  const [active, setActive] = useState(0);
  const doctor = doctors[active] ?? doctors[0];
  const facts = doctor ? [
    { label: "Specialty", values: [doctor.specialty], icon: Stethoscope },
    { label: "Experience", values: [doctor.experience], icon: Award },
    { label: "Education", values: doctor.education ?? [], icon: GraduationCap },
  ] : [];

  return (
    <>
      <section className="page-top lagoon-light">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Our specialists</Eyebrow>
            <PageTitle>Meet your dentist.</PageTitle>
          </div>
          <div role="group" aria-label="Choose a dentist" className="page-enter flex flex-wrap gap-3">
            {doctors.map((item, index) => (
              <button
                key={item._id}
                type="button"
                aria-label={item.name}
                title={item.name}
                aria-pressed={doctor === item}
                onClick={() => setActive(index)}
                className={cn("relative rounded-full border-2 p-1 transition-colors hover:border-lagoon",
                  doctor === item ? "border-accent" : "border-transparent")}
              >
                <span className="relative flex size-12 overflow-hidden rounded-full bg-pale sm:size-15">
                  <Portrait doctor={item} small />
                </span>
                {doctor === item && <Check size={20} strokeWidth={3} aria-hidden="true"
                  className="absolute right-0 bottom-0 rounded-full bg-accent p-1 text-white" />}
              </button>
            ))}
          </div>
        </div>
        {doctor ? (
          <div className="mt-8 grid items-start gap-7 lg:mt-14 lg:grid-cols-[.92fr_1.08fr] lg:gap-[6vw]">
            <div key={doctor._id} className="page-image flex aspect-[1.14] lg:aspect-[.95]">
              <Portrait doctor={doctor} />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-foreground/90 to-transparent p-6 pt-20 text-white sm:p-9 sm:pt-28">
                <h2 className="headline">{doctor.name}</h2>
                <p className="mt-2">{doctor.role}</p>
              </div>
            </div>
            <div aria-live="polite" className="self-center">
              <div key={doctor._id} className="rise">
                <span className="sr-only">{doctor.name}, {doctor.role}</span>
                <p className="lead max-w-160">{doctor.bio}</p>
                <dl className="my-7 border-b border-foreground/20 sm:my-9">
                  {facts.map(({ label, values, icon: Icon }) => values.some(Boolean) && (
                    <div key={label} className="grid gap-2 border-t border-foreground/20 py-4 sm:grid-cols-[10rem_1fr]">
                      <dt className="flex items-center gap-2 self-start text-mute">
                        <Icon size={19} aria-hidden="true" /> {label}
                      </dt>
                      <dd className="space-y-1 font-medium max-sm:pl-7">
                        {values.map((value) => <span key={value} className="block">{value}</span>)}
                      </dd>
                    </div>
                  ))}
                </dl>
                <BookLink doctorId={doctor._id} className="site-button bg-accent text-white">
                  Book with this dentist <ArrowUpRight size={18} aria-hidden="true" />
                </BookLink>
              </div>
            </div>
          </div>
        ) : <p className="lead mt-8">The list is unavailable. Please try again in a few minutes.</p>}
      </section>
      <BookingBanner />
    </>
  );
}
