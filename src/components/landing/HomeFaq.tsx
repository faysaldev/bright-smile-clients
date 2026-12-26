"use client";

import { useState } from "react";
import Link from "next/link";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import { cn } from "@/src/lib/utils";

export default function HomeFaq() {
  const { data: settings } = useGetSettingsQuery(undefined);
  const { phone } = getClinicInfo(settings);
  const [open, setOpen] = useState<number | null>(0);

  const questions = [
    {
      q: "Do I pay when I book?",
      a: "No. Booking online is free. You choose a time, and the clinic confirms it by email.",
    },
    {
      q: "How does the live queue work?",
      a: "Every booking has a serial number and a private link. On the day, the link shows which number is with the doctor and about how long you have left. It never shows anyone's name.",
    },
    {
      q: "Can I come without booking?",
      a: "Yes. Reception can add you to the day's queue and give you a serial number.",
    },
    {
      q: "Does teeth whitening hurt?",
      a: "Your teeth can feel sensitive for a short time afterwards. Tell your dentist if you already have sensitive teeth, so they can plan for it.",
    },
    {
      q: "How often should I see a dentist?",
      a: "For most people a checkup every six months works well. Your dentist may suggest more or fewer visits.",
    },
    {
      q: "What should I do in an emergency?",
      a: `Call us on ${phone}. We will tell you what to do first and find you the earliest time we can.`,
    },
  ];

  return (
    <section className="bg-secondary px-6 lg:px-16 py-20 lg:py-24">
      <div className="lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-24">
        <div className="mb-10">
          <h2 className="heading-2">Before you book</h2>
          <Link href="/faq" className="landing-link mt-6 inline-block text-accent">
            Read all questions
          </Link>
        </div>
        <ul>
          {questions.map(({ q, a }, index) => {
            const isOpen = open === index;
            return (
              <li key={q} className="border-t border-foreground/15 last:border-b">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left heading-6 rounded-lg outline-offset-4"
                  >
                    {q}
                    <span aria-hidden="true" className={cn("plus", isOpen && "plus-open")} />
                  </button>
                </h3>
                <div id={`faq-${index}`} className={cn("landing-fold", isOpen && "landing-fold-open")}>
                  <div inert={!isOpen}>
                    <p className="body-3 max-w-xl pb-6 text-muted-foreground text-pretty">{a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
