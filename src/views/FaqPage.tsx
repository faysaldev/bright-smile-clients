"use client";

import { useState } from "react";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageSweep from "@/src/components/site/PageSweep";
import type { getQuestionGroups } from "@/src/lib/questions";
import { cn } from "@/src/lib/utils";

export default function FaqPage({
  groups,
}: {
  groups: ReturnType<typeof getQuestionGroups>;
}) {
  const [open, setOpen] = useState<string | null>("0-0");

  return (
    <>
      <section className="page-top relative isolate">
        <PageSweep />
        <h1 className="display">Ask it here first</h1>
        <div className="mt-14 space-y-14">
          {groups.map(({ title, questions }, groupIndex) => (
            <div key={title} className="two-columns gap-y-4!">
              <h2 className="headline">{title}</h2>
              <ul className="border-b border-line">
                {questions.map(({ question, answer }, index) => {
                  const id = `${groupIndex}-${index}`;
                  const isOpen = open === id;
                  return (
                    <li key={id} className="border-t border-line">
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={`answer-${id}`}
                          onClick={() => setOpen(isOpen ? null : id)}
                          className="flex w-full items-center justify-between gap-6 rounded-lg py-5.5 text-left text-xl leading-snug font-semibold"
                        >
                          {question}
                          <span aria-hidden="true" className={cn("plus text-accent", isOpen && "plus-open")} />
                        </button>
                      </h3>
                      <div id={`answer-${id}`} className={cn("fold", isOpen && "fold-open")}>
                        <div inert={!isOpen}>
                          <p className="max-w-140 pb-6 text-mute">{answer}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <BookingBanner title="Still not sure? Come and ask." />
    </>
  );
}
