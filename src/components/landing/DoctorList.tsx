"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HomeDoctor } from "@/src/lib/homeData";
import { cn } from "@/src/lib/utils";

export default function DoctorList({ doctors: all }: { doctors: HomeDoctor[] }) {
  const doctors = all.slice(0, 5);
  const [active, setActive] = useState(0);

  return (
    <section className="bg-foreground text-white px-6 lg:px-16 py-20 lg:py-24">
      <div className="lg:grid lg:grid-cols-2 lg:gap-24 lg:items-center">
        <div>
          <h2 className="heading-4 mb-10">Who you will meet</h2>
          <ul>
            {doctors.map((doctor, index) => {
              const isOpen = index === active;
              return (
                <li key={doctor._id} className="border-t border-white/20 last:border-b">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActive(index)}
                    className="w-full py-6 text-left rounded-lg outline-offset-4"
                  >
                    <span
                      className={cn(
                        "block heading-3 transition-[opacity,translate] duration-500 ease-out-quint",
                        isOpen ? "lg:translate-x-4" : "opacity-60 hover:opacity-100",
                      )}
                    >
                      {doctor.name}
                    </span>
                  </button>
                  <div className={cn("landing-fold", isOpen && "landing-fold-open")}>
                    <div inert={!isOpen}>
                      <div className="pb-8 lg:pl-4 space-y-4">
                        <div className="relative aspect-4/5 overflow-hidden rounded-3xl lg:hidden">
                          <Image src={doctor.image} alt={doctor.name} fill sizes="90vw" className="object-cover object-top" />
                        </div>
                        <p className="title-2">{doctor.role}</p>
                        <p className="body-3 max-w-lg text-white/75 text-pretty">
                          {doctor.bio}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link href="/specialist" className="landing-link mt-10 inline-block">
            See all our dentists
          </Link>
        </div>

        <div className="hidden lg:block relative h-[80vh] max-h-190 overflow-hidden rounded-3xl bg-white/10">
          {doctors.map((doctor, index) => (
            <div
              key={doctor._id}
              aria-hidden={index !== active}
              className={cn("portrait absolute inset-0", index === active && "portrait-active")}
            >
              <Image src={doctor.image} alt={doctor.name} fill sizes="50vw" className="object-cover object-top" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
