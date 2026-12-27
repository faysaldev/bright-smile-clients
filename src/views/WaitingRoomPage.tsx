"use client";

import { useEffect, useState } from "react";
import QueueTeeth from "@/src/components/site/QueueTeeth";
import { cn } from "@/src/lib/utils";
import { useGetWaitingRoomQuery } from "@/src/redux/features/queue/queueApi";

const TEETH_SHOWN = 6;

// On each colour the number with the doctor has to stand out
const COLOURS = [
  "bg-lagoon text-white [--now:var(--foreground)]",
  "bg-foam [--gum:var(--color-lagoon)]",
  "bg-seafoam [--gum:var(--color-foreground)]",
];

export default function WaitingRoomPage() {
  const { data: doctors, isError } = useGetWaitingRoomQuery(undefined, {
    pollingInterval: 10000,
    refetchOnMountOrArgChange: true,
  });
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      );
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-svh flex-col gap-[clamp(1rem,1.7vw,2rem)] bg-foreground p-[clamp(1rem,2.4vw,3rem)]">
      <header className="flex items-center justify-between gap-4 text-[clamp(1.75rem,3.1vw,3.75rem)] leading-tight font-semibold tracking-[-0.035em] text-white">
        <h1>Now serving</h1>
        <p className="tabular-nums">{time}</p>
      </header>

      {isError && (
        <p role="alert" className="rounded-2xl bg-rose px-6 py-4 text-2xl font-semibold text-wine">
          Connection lost. Please ask reception for the current number.
        </p>
      )}

      {doctors?.length ? (
        <div className="grid flex-1 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,22rem),1fr))] gap-[clamp(1rem,1.3vw,1.5rem)]">
          {doctors.map((doctor, index) => (
            <section
              key={doctor.doctorId}
              className={cn(
                "flex flex-col justify-between gap-6 rounded-[clamp(1.75rem,1.9vw,2.25rem)] p-[clamp(1.5rem,2.1vw,2.5rem)]",
                COLOURS[index % COLOURS.length],
              )}
            >
              <div>
                <h2 className="text-[clamp(1.5rem,2.3vw,2.75rem)] leading-tight font-semibold tracking-[-0.03em]">
                  {doctor.doctorName}
                </h2>
                {doctor.delayMinutes > 0 && (
                  <p className="mt-2 text-[clamp(1.125rem,1.4vw,1.625rem)] font-medium">
                    Running about {doctor.delayMinutes} minutes late
                  </p>
                )}
              </div>
              {doctor.nowServing ? (
                <p
                  key={doctor.nowServing}
                  className="rise text-center text-[clamp(9rem,min(20.8vw,37svh),25rem)] leading-[0.82] font-semibold tracking-[-0.06em] tabular-nums"
                >
                  {doctor.nowServing}
                </p>
              ) : (
                <p className="text-center text-[clamp(2rem,3.4vw,4rem)] leading-tight font-semibold tracking-[-0.03em]">
                  Starting soon
                </p>
              )}
              <div>
                <QueueTeeth
                  label={`Queue for ${doctor.doctorName}`}
                  fill={TEETH_SHOWN}
                  className="[--tooth:clamp(3.25rem,3.1vw,4.5rem)]"
                  teeth={[
                    ...(doctor.nowServing
                      ? [{ serial: doctor.nowServing, state: "now" as const }]
                      : []),
                    ...doctor.next.map((serial) => ({ serial, state: "here" as const })),
                  ]}
                />
                {doctor.next.length === 0 && (
                  <p className="mt-3 text-[clamp(1.125rem,1.4vw,1.625rem)] font-medium">No one is waiting</p>
                )}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center text-center text-[clamp(1.75rem,3.1vw,3.75rem)] font-semibold tracking-tight text-white">
          {doctors && "The queue has not started yet"}
        </p>
      )}
    </div>
  );
}
