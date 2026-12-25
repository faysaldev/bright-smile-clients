"use client";

import { useEffect, useState } from "react";
import { useGetWaitingRoomQuery } from "@/src/redux/features/queue/queueApi";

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
    <div className="min-h-screen bg-slate-50 p-8 lg:p-12 flex flex-col">
      <header className="flex items-baseline justify-between mb-8">
        <h1 className="text-3xl lg:text-4xl font-heading font-bold text-slate-900">
          Now serving
        </h1>
        <p className="text-3xl lg:text-4xl font-semibold text-slate-600 tabular-nums">
          {time}
        </p>
      </header>

      {isError && (
        <p role="alert" className="mb-6 rounded-2xl bg-red-50 text-red-700 px-6 py-4 text-xl">
          Connection lost. Please ask reception for the current number.
        </p>
      )}

      {doctors?.length ? (
        <div className="grid gap-6 flex-1 auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(100%,24rem),1fr))]">
          {doctors.map((doctor) => (
            <section
              key={doctor.doctorId}
              className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col items-center justify-center text-center"
            >
              <h2 className="text-2xl lg:text-3xl font-semibold text-slate-800">
                {doctor.doctorName}
              </h2>
              <p
                key={doctor.nowServing}
                className="text-[9rem] lg:text-[12rem] leading-none font-bold text-primary tabular-nums my-6 motion-safe:animate-in motion-safe:zoom-in-75 duration-500"
              >
                {doctor.nowServing ?? "–"}
              </p>
              <p className="text-2xl lg:text-3xl text-slate-600 tabular-nums">
                {doctor.next.length > 0
                  ? `Next: ${doctor.next.join(", ")}`
                  : "No one waiting"}
              </p>
              {doctor.delayMinutes > 0 && (
                <p className="mt-6 rounded-xl bg-amber-50 text-amber-800 px-5 py-2 text-xl">
                  Running about {doctor.delayMinutes} minutes late
                </p>
              )}
            </section>
          ))}
        </div>
      ) : (
        doctors && (
          <p className="flex-1 flex items-center justify-center text-3xl text-slate-500 text-center">
            The queue has not started yet.
          </p>
        )
      )}
    </div>
  );
}
