"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/src/lib/utils";

const STEPS = [
  {
    title: "Pick a time that suits you",
    text: "Choose the treatment, the doctor and a free time. You get a serial number and a private link straight away.",
  },
  {
    title: "Follow the queue from anywhere",
    text: "Open your link on the day. It shows who is with the doctor, how many people are before you, and about how long is left.",
  },
  {
    title: "Walk in when it is your turn",
    text: "Tell reception when you arrive. Your phone and the screen in the clinic both show when to go in.",
  },
];

const TIMES = {
  Morning: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"],
  Afternoon: ["14:00", "14:30", "15:00", "15:30"],
};
const PICKED = "10:30";
const TAKEN = ["09:30", "14:30"];

/** A small working model of the real booking and queue pages. */
function PhoneScreen({ step }: { step: number }) {
  const serving = [0, 2, 4][step];
  return (
    <div
      aria-hidden="true"
      className="relative w-72 shrink-0 h-[36rem] rounded-[2.5rem] bg-foreground p-3"
    >
      <div className="relative size-full overflow-hidden rounded-[1.75rem] bg-white">
        <div className={cn("phone-page", step !== 0 && "phone-page-off")}>
          <p className="title-1">Choose a time</p>
          {Object.entries(TIMES).map(([label, times]) => (
            <div key={label}>
              <p className="caption-2 text-muted-foreground mt-6">{label}</p>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {times.map((time) => (
                  <span
                    key={time}
                    className={cn(
                      "body-4 rounded-xl py-3 text-center",
                      time === PICKED
                        ? "bg-accent text-white"
                        : TAKEN.includes(time)
                          ? "bg-muted text-muted-foreground/60 line-through"
                          : "bg-secondary text-foreground",
                    )}
                  >
                    {time}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <span className="body-4 mt-auto rounded-xl bg-foreground py-3 text-center text-white">
            Confirm booking
          </span>
        </div>

        <div className={cn("phone-page", step === 0 && "phone-page-off")}>
          <div className="grid grid-cols-2 text-center">
            <div>
              <p className="caption-2 text-muted-foreground">Your serial</p>
              <p className="text-6xl font-semibold text-accent mt-2">4</p>
            </div>
            <div>
              <p className="caption-2 text-muted-foreground">Now serving</p>
              <div className="h-15 overflow-hidden mt-2">
                <div
                  className="phone-counter text-6xl font-semibold"
                  style={{ transform: `translateY(-${serving * 20}%)` }}
                >
                  {[0, 1, 2, 3, 4].map((number) => (
                    <p key={number} className="h-15">
                      {number}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="mt-10 space-y-3">
            {[1, 2, 3, 4].map((serial) => (
              <div
                key={serial}
                className={cn(
                  "body-4 flex justify-between rounded-xl px-4 py-3 transition-colors duration-500",
                  serial === serving
                    ? "bg-accent text-white"
                    : serial < serving
                      ? "bg-white text-muted-foreground"
                      : "bg-secondary",
                )}
              >
                <span>{serial === 4 ? "You" : `Patient ${serial}`}</span>
                <span>
                  {serial === serving
                    ? "With doctor"
                    : serial < serving
                      ? "Done"
                      : "Waiting"}
                </span>
              </div>
            ))}
          </div>
          <p className="title-3 mt-auto text-center text-balance">
            {step === 2
              ? "It is your turn. Please go in to the doctor."
              : "1 patient before you, about 25 minutes left."}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function VisitSteps() {
  const [step, setStep] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = [...listRef.current!.children];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setStep(items.indexOf(entry.target));
        }
      },
      // A thin line across the middle of the screen
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="px-6 lg:px-16 py-20 lg:py-24">
      <h2 className="heading-2 max-w-[680px]">How a visit works</h2>
      <div className="lg:grid lg:grid-cols-[1fr_auto] lg:gap-24 lg:pr-[8vw]">
        <ol ref={listRef}>
          {STEPS.map((item, index) => (
            <li
              key={item.title}
              className="flex flex-col justify-center gap-10 pt-16 lg:py-0 lg:min-h-[75vh]"
            >
              <div
                className={cn(
                  "max-w-lg space-y-4 transition-opacity duration-500 ease-out-quint",
                  step !== index && "lg:opacity-35",
                )}
              >
                <h3 className="heading-3">
                  {index + 1}. {item.title}
                </h3>
                <p className="title-2 text-muted-foreground text-pretty">
                  {item.text}
                </p>
              </div>
              <div className="flex justify-center lg:hidden">
                <PhoneScreen step={index} />
              </div>
            </li>
          ))}
        </ol>
        <div className="hidden lg:block">
          <div className="sticky top-0 h-svh flex items-center">
            <PhoneScreen step={step} />
          </div>
        </div>
      </div>
    </section>
  );
}
