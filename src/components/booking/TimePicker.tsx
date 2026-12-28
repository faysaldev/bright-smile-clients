"use client";

import { useState } from "react";
import { useCheckAvailabilityQuery } from "@/src/redux/features/appointments/appointmentsApi";
import { useOpenings } from "@/src/hooks/useOpenings";
import {
  formatAppointmentDay,
  toCalendarDate,
  toDayString,
} from "@/src/lib/appointmentDate";
import { type Doctor, isDayUnavailable } from "@/src/lib/doctorSchedule";
import { cn } from "@/src/lib/utils";

const DAYS_SHOWN = 7;

const addDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/** Which group of seven days, counted from today, holds this day. */
const getPage = (day: string) => {
  const today = toCalendarDate(toDayString(new Date()));
  const days = (toCalendarDate(day).getTime() - today.getTime()) / 86_400_000;
  return Math.max(0, Math.floor(Math.round(days) / DAYS_SHOWN));
};

export default function TimePicker({
  doctor,
  date,
  timeSlot,
  onChange,
}: {
  doctor: Doctor;
  date: string | null;
  timeSlot: string | null;
  onChange: (date: string, timeSlot: string) => void;
}) {
  // Until a day is chosen, show the first one with a free time
  const openings = useOpenings(doctor);
  const [chosenPage, setPage] = useState<number | null>(null);
  const day = chosenPage === null ? date || openings.day : date;
  const page = chosenPage ?? (day ? getPage(day) : 0);

  // A time must always belong to a visible day, even after paging back.
  const changeWeek = (next: number) => {
    const start = addDays(new Date(), next * DAYS_SHOWN);
    const workingDay = Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(start, i))
      .find((item) => !isDayUnavailable(item, doctor.schedule));
    setPage(next);
    onChange(workingDay ? toDayString(workingDay) : "", "");
  };

  const { currentData, isError, refetch } = useCheckAvailabilityQuery(
    { doctorId: doctor._id, date: day },
    // Others are booking too, so ask again each time a day is opened
    { skip: !day, refetchOnMountOrArgChange: true },
  );
  const allSlots: string[] = currentData?.allSlots ?? [];
  const openSlots: string[] = currentData?.availableSlots ?? [];
  const firstDay = addDays(new Date(), page * DAYS_SHOWN);

  return (
    <div className="booking-time @container flex flex-col gap-4 lg:gap-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={page === 0}
          onClick={() => changeWeek(page - 1)}
          className="site-button site-button-sm bg-pale max-sm:px-3"
        >
          Earlier days
        </button>
        <button
          type="button"
          onClick={() => changeWeek(page + 1)}
          className="site-button site-button-sm bg-pale max-sm:px-3"
        >
          Later days
        </button>
      </div>
      <div key={page} role="group" aria-label="Day" className="grid grid-cols-4 gap-1.5 @min-[22rem]:grid-cols-7">
        {Array.from({ length: DAYS_SHOWN }, (_, index) => {
          const item = addDays(firstDay, index);
          const value = toDayString(item);
          const isClosed = isDayUnavailable(item, doctor.schedule);
          const isChosen = value === day;
          return (
            <button
              key={value}
              type="button"
              disabled={isClosed}
              aria-pressed={isChosen}
              aria-label={`${formatAppointmentDay(value)}${isClosed ? ", closed" : ""}`}
              onClick={() => onChange(value, "")}
              className={cn(
                "min-h-18 rounded-xl lg:min-h-21 disabled:cursor-not-allowed",
                isChosen
                  ? "bg-accent text-white"
                  : isClosed
                    ? "text-mute"
                    : "bg-pale hover:bg-foam",
              )}
            >
              <span className="block text-sm">
                {item.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="block text-xl lg:text-[1.625rem] leading-tight font-semibold">{item.getDate()}</span>
              <span className="block text-xs">
                {isClosed ? "Closed" : item.toLocaleDateString("en-US", { month: "short" })}
              </span>
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="min-h-60">
        {!day && chosenPage !== null ? (
          <p>There are no working days this week. Choose another week.</p>
        ) : isError ? (
          <div className="flex flex-col items-start gap-4">
            <p>The free times did not load. Check your connection and try again.</p>
            <button type="button" onClick={refetch} className="site-button site-button-sm bg-pale max-sm:px-3">
              Try again
            </button>
          </div>
        ) : !day && !openings.isSearching ? (
          <p>There is no free time in the next three weeks. Choose a later day above.</p>
        ) : (
          <>
            <h2 className="subhead min-h-7">{day && formatAppointmentDay(day)}</h2>
            {currentData && openSlots.length === 0 ? (
              <p className="mt-3.5 text-mute">
                No free time is left on this day. Choose another day.
              </p>
            ) : (
              <div key={day} className="booking-slots mt-3.5 grid grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2 text-sm lg:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] lg:text-base">
                {currentData
                  ? allSlots.map((slot) => {
                      const isFull = !openSlots.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isFull}
                          aria-pressed={slot === timeSlot}
                          aria-label={isFull ? `${slot}, not free` : slot}
                          onClick={() => onChange(day!, slot)}
                          className={cn(
                            "min-h-12 rounded-full font-semibold disabled:cursor-not-allowed",
                            slot === timeSlot
                              ? "bg-accent text-white"
                              : isFull
                                ? "text-mute line-through"
                                : "bg-pale hover:bg-foam",
                          )}
                        >
                          {slot}
                        </button>
                      );
                    })
                  : Array.from({ length: 12 }, (_, index) => (
                      <span key={index} className="h-12 animate-pulse rounded-[10px] bg-pale" />
                    ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
