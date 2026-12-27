"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import BookingBanner from "@/src/components/site/BookingBanner";
import PageTitle from "@/src/components/site/PageTitle";
import { Arrow, Eyebrow } from "@/src/components/site/icons";
import type { getQuestionGroups } from "@/src/lib/questions";
import { cn } from "@/src/lib/utils";

export default function FaqPage({ groups }: { groups: ReturnType<typeof getQuestionGroups> }) {
  const [open, setOpen] = useState<string | null>(groups[0]?.questions[0]?.question ?? null);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const results = groups.map(({ title, questions }) => ({
    title, questions: questions.filter(({ question, answer }) =>
      `${title} ${question} ${answer}`.toLowerCase().includes(query)),
  })).filter(({ questions }) => questions.length);
  const count = results.reduce((total, group) => total + group.questions.length, 0);

  return (
    <>
      <section className="page-top lagoon-light grid items-start gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-[6vw]">
        <div className="lg:sticky lg:top-28">
          <Eyebrow>Frequently asked questions</Eyebrow>
          <PageTitle accent="We can help.">Questions?</PageTitle>
          <label className="page-search page-enter mt-7 max-w-110">
            <Search size={20} aria-hidden="true" />
            <input type="search" aria-label="Search questions" placeholder="Search questions"
              value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
          <Link href="/contact" className="page-link mt-4 text-accent">Ask our team <Arrow /></Link>
        </div>
        <div className="page-enter space-y-10">
          <p role="status" className={count ? "sr-only" : "lead"}>
            {count ? `${count} results` : "No questions match. Try another search or ask our team."}
          </p>
          {results.map(({ title, questions }, groupIndex) => (
            <div key={title}>
              <h2 className="headline-sm mb-5">{title}</h2>
              <ul className="divide-y divide-foreground/20 border-y border-foreground/20">
                {questions.map(({ question, answer }, index) => {
                  const id = `answer-${groupIndex}-${index}`;
                  const isOpen = open === question;
                  return (
                    <li key={question}>
                      <h3>
                        <button type="button" aria-expanded={isOpen} aria-controls={id}
                          onClick={() => setOpen(isOpen ? null : question)}
                          className="group flex w-full items-center justify-between gap-5 py-4 text-left text-xl leading-snug font-medium tracking-tight hover:text-accent">
                          {question}
                          <span className={cn("grid size-10 shrink-0 place-items-center rounded-full transition-colors",
                            isOpen ? "bg-foreground text-white" : "bg-white text-accent group-hover:bg-foam")}>
                            <span aria-hidden="true" className={cn("plus", isOpen && "plus-open")} />
                          </span>
                        </button>
                      </h3>
                      <div id={id} className={cn("fold", isOpen && "fold-open")}>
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
      <BookingBanner />
    </>
  );
}
