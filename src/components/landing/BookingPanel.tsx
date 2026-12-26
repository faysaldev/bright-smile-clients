"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useInView } from "@/src/hooks/useInView";
import { useOpenings } from "@/src/hooks/useOpenings";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import type { HomeDoctor } from "@/src/lib/homeData";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import {
  resetBooking,
  setDateTime,
  setDoctor,
} from "@/src/redux/features/booking/bookingSlice";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import { cn } from "@/src/lib/utils";

const MAX_TIMES = 8;

// Upper front teeth, in the order you see them in a smile
const TEETH = [62, 66, 72, 70, 82, 104, 104, 82, 70, 72, 66, 62];

function TeethEdge({ isIn }: { isIn: boolean }) {
  return (
    <div aria-hidden="true" className="flex justify-center gap-1 overflow-hidden px-2">
      {TEETH.map((width, index) => (
        <span
          key={index}
          className={cn("edge-tooth bg-secondary", isIn && "edge-tooth-in")}
          style={{
            flexGrow: width,
            transitionDelay: `${Math.abs(index - 5.5) * 45}ms`,
          }}
        />
      ))}
    </div>
  );
}

export default function BookingPanel({ doctors }: { doctors: HomeDoctor[] }) {
  const ref = useRef<HTMLElement>(null);
  const isIn = useInView(ref, 0.15);
  const [doctorId, setDoctorId] = useState(doctors[0]?._id);
  const doctor = doctors.find((item) => item._id === doctorId);
  const { day, slots, isSearching } = useOpenings(doctor);
  const { data: settings } = useGetSettingsQuery(undefined);
  const clinic = getClinicInfo(settings);
  const dispatch = useDispatch();
  const router = useRouter();

  const book = (timeSlot: string) => {
    dispatch(resetBooking());
    dispatch(setDoctor(doctor!._id));
    dispatch(setDateTime({ date: day!, timeSlot }));
    router.push("/booking");
  };

  return (
    <section ref={ref} className="bg-accent text-white">
      <TeethEdge isIn={isIn} />
      <div className="px-6 lg:px-16 py-20 lg:py-24 lg:grid lg:grid-cols-2 lg:gap-24">
        <div className="space-y-6 mb-10">
          <h2 className="heading-1">Pick a time and you are in.</h2>
          <p className="title-1 max-w-md text-white/90 text-pretty">
            Free to book. If you would rather talk, call{" "}
            <a href={clinic.phoneHref} className="landing-link whitespace-nowrap">
              {clinic.phone}
            </a>
            .
          </p>
          <Link href="/booking" className="landing-button bg-white text-accent">
            Book an appointment
          </Link>
        </div>

        {doctor && (
          <div>
            <div role="group" aria-label="Choose a dentist" className="flex flex-wrap gap-2">
              {doctors.slice(0, 5).map((item) => (
                <button
                  key={item._id}
                  type="button"
                  aria-pressed={item._id === doctorId}
                  onClick={() => setDoctorId(item._id)}
                  className={cn(
                    "body-4 min-h-11 rounded-xl px-4 transition-colors duration-300 active:scale-[0.98]",
                    item._id === doctorId
                      ? "bg-foreground text-white"
                      : "bg-white/15 hover:bg-white/25",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="mt-8 min-h-44" aria-live="polite">
              {day ? (
                <div key={`${doctorId}${day}`} className="animate-in fade-in duration-500">
                  <p className="title-1">{formatAppointmentDay(day)}</p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
                    {slots.slice(0, MAX_TIMES).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => book(slot)}
                        className="body-4 min-h-12 rounded-xl bg-white text-accent transition-[background-color,scale] duration-300 hover:bg-secondary active:scale-[0.98]"
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              ) : isSearching ? (
                <div role="status" aria-label="Looking for free times">
                  <div className="h-7 w-56 rounded-lg bg-white/15 animate-pulse" />
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-4">
                    {Array.from({ length: MAX_TIMES }, (_, i) => (
                      <div key={i} className="h-12 rounded-xl bg-white/15 animate-pulse" />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="title-2 max-w-sm text-white/90">
                  We could not find a free time for {doctor.name} right now.
                  Choose another dentist or call us.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
