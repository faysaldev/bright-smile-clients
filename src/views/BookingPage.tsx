"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import type { BookingDetails } from "@/src/components/booking/BookingPDF";
import TimePicker from "@/src/components/booking/TimePicker";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import type { getClinicInfo } from "@/src/lib/clinicSettings";
import type { PublicDoctor, PublicService } from "@/src/lib/publicData";
import { getTrackingLink } from "@/src/lib/trackingLink";
import { getTeethImage } from "@/src/lib/treatments";
import { cn } from "@/src/lib/utils";
import { useCreateAppointmentMutation } from "@/src/redux/features/appointments/appointmentsApi";
import {
  resetBooking,
  setDateTime,
  setDoctor,
  setNextStep,
  setPatientInfo,
  setPrevStep,
  setService,
} from "@/src/redux/features/booking/bookingSlice";
import type { RootState } from "@/src/redux/store/store";

const BookingDownloadButton = dynamic(
  () => import("@/src/components/booking/BookingDownloadButton"),
  { ssr: false },
);

const STEPS = [
  { name: "Treatment", heading: "What do you need?" },
  { name: "Dentist", heading: "Who would you like to see?" },
  { name: "Time", heading: "When suits you?" },
  { name: "You", heading: "Who is coming?" },
];
const TIME_STEP = 3;
const LAST_STEP = 4;
const choiceClass = "border-2 bg-white text-left transition-colors duration-300";

export default function BookingPage({
  services,
  doctors,
  clinic,
}: {
  services: PublicService[];
  doctors: PublicDoctor[];
  clinic: ReturnType<typeof getClinicInfo>;
}) {
  const dispatch = useDispatch();
  const { step, serviceId, doctorId, date, timeSlot, patientInfo } = useSelector(
    (state: RootState) => state.booking,
  );
  const [createAppointment, { isLoading }] = useCreateAppointmentMutation();
  const [booked, setBooked] = useState<BookingDetails | null>(null);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const view = booked ? "booked" : step;
  const shownView = useRef(view);

  // Each step starts at the top, and screen readers hear its heading
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [view]);

  const service = services.find((item) => item._id === serviceId);
  const doctor = doctors.find((item) => item._id === doctorId);
  const patient = patientInfo!;
  const isReady = [!!service, !!doctor, !!date && !!timeSlot, true][step - 1];
  const summary = [
    ["Treatment", booked?.service ?? service?.title],
    ["Dentist", booked?.doctor ?? doctor?.name],
    ["Day", booked?.date ?? (date && timeSlot && formatAppointmentDay(date))],
    ["Time", booked?.time ?? timeSlot],
  ];

  const change = (changes: Partial<typeof patient>) =>
    dispatch(setPatientInfo({ ...patient, ...changes }));

  const goBack = () => {
    setError("");
    dispatch(setPrevStep());
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (step < LAST_STEP) {
      setError("");
      dispatch(setNextStep());
      return;
    }
    // Something chosen earlier is no longer offered
    if (!service || !doctor || !date || !timeSlot) {
      dispatch(resetBooking());
      return;
    }
    try {
      const { serial, trackingToken } = await createAppointment({
        serviceId: service._id,
        doctorId: doctor._id,
        date,
        timeSlot,
        patientInfo: patient,
      }).unwrap();
      setError("");
      setBooked({
        patientName: patient.name,
        patientEmail: patient.email,
        patientPhone: patient.phone,
        service: service.title,
        doctor: doctor.name,
        date: formatAppointmentDay(date),
        time: timeSlot,
        serial,
        trackingUrl: getTrackingLink(trackingToken),
      });
      dispatch(resetBooking());
    } catch (failure) {
      const { status, data } = failure as {
        status?: number | string;
        data?: { message?: string };
      };
      if (status === 409) {
        setError("Someone else just took that time. Please choose another one.");
        dispatch(setDateTime({ date, timeSlot: "" }));
        dispatch(setPrevStep());
        return;
      }
      setError(
        data?.message ??
          `The booking was not made. Check your connection and try again, or call ${clinic.phone}.`,
      );
    }
  };

  return (
    <section className="page-top flex flex-col gap-5 bg-pale lg:min-h-svh lg:flex-row lg:pt-28!">
      <aside className="panel flex flex-col justify-between gap-8 bg-foreground p-6 text-white sm:p-8 lg:w-[31%] lg:shrink-0">
        <h1 ref={headingRef} tabIndex={-1} className="headline outline-none">
          {booked ? "See you soon" : STEPS[step - 1].heading}
        </h1>
        <dl>
          {summary.map(([label, value]) => (
            <div
              key={label}
              className={cn(
                "flex justify-between gap-4 border-t border-white/22 py-3.5",
                !value && "max-lg:hidden",
              )}
            >
              <dt className="text-mist">{label}</dt>
              <dd className="text-right font-semibold text-balance">{value || "Not chosen"}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <div className="panel flex min-h-160 min-w-0 flex-1 flex-col bg-white p-5 sm:p-10">
        {booked ? (
          <div role="status" className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <div className="overflow-hidden" aria-hidden="true">
              <div className="relative z-1 h-9 w-65 rounded-t-[18px] bg-seafoam" />
              <div className="drop mx-auto flex h-52.5 w-50 items-center justify-center rounded-[0_0_44%_44%/0_0_34%_34%] bg-accent text-[7rem] leading-none font-semibold tracking-tighter text-white tabular-nums">
                {booked.serial}
              </div>
            </div>
            <h2 className="headline">You are number {booked.serial}</h2>
            <p className="lead max-w-110 text-mute">
              Save your link and open it on the day. We confirm by email.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a href={booked.trackingUrl} target="_blank" className="site-button bg-accent text-white">
                Follow the live queue
              </a>
              <BookingDownloadButton
                data={booked}
                clinic={clinic}
                className="site-button bg-pale"
              />
            </div>
          </div>
        ) : services.length === 0 || doctors.length === 0 ? (
          <div className="space-y-4">
            <h2 className="subhead">Online booking is not available right now</h2>
            <p>
              Please try again in a few minutes, or call{" "}
              <a href={clinic.phoneHref} className="font-semibold underline underline-offset-4">
                {clinic.phone}
              </a>
              .
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col gap-7">
            <ol aria-label="Steps" className="flex gap-1.5">
              {STEPS.map(({ name }, index) => (
                <li
                  key={name}
                  aria-current={index + 1 === step ? "step" : undefined}
                  className={cn("flex-1 space-y-2 text-sm font-semibold", index >= step && "text-mute")}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "block h-3.5 rounded-b-lg transition-colors duration-500",
                      index < step ? "bg-accent" : "bg-pale",
                    )}
                  />
                  {name}
                </li>
              ))}
            </ol>

            {error && (
              <p role="alert" className="rounded-lg bg-rose px-4 py-3 text-wine">{error}</p>
            )}

            {step === 1 && (
              <div role="group" aria-label="Treatment" className="rise flex flex-col gap-2.5">
                {services.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    aria-pressed={item._id === serviceId}
                    onClick={() => dispatch(setService(item._id))}
                    className={cn(
                      choiceClass,
                      "flex min-h-24 items-center gap-4 rounded-2xl p-3 pr-5 sm:gap-5",
                      item._id === serviceId ? "border-accent" : "border-line hover:border-line-strong",
                    )}
                  >
                    <span className="flex h-19 w-24 shrink-0 items-center rounded-[10px] bg-foreground px-2 sm:w-26">
                      <Image
                        src={getTeethImage(`${item.slug} ${item.title}`)}
                        alt=""
                        sizes="96px"
                        className="max-h-15.5 w-full object-contain"
                      />
                    </span>
                    <span>
                      <span className="block text-lg leading-snug font-semibold">{item.title}</span>
                      <span className="flex flex-wrap gap-x-4 text-mute">
                        <span>{item.priceRange}</span>
                        <span>{item.duration}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div role="group" aria-label="Dentist" className="rise grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {doctors.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    aria-pressed={item._id === doctorId}
                    onClick={() => dispatch(setDoctor(item._id))}
                    className={cn(
                      choiceClass,
                      "flex overflow-hidden rounded-[18px] sm:flex-col",
                      item._id === doctorId ? "border-accent" : "border-line hover:border-line-strong",
                    )}
                  >
                    <span className="relative min-h-28 w-28 shrink-0 bg-pale sm:h-65 sm:w-full">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 300px, 112px"
                          className="object-cover object-[50%_20%]"
                        />
                      )}
                    </span>
                    <span className="self-center p-4 sm:self-start">
                      <span className="block text-[1.0625rem] font-semibold">{item.name}</span>
                      <span className="text-sm text-mute">{item.role}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}

            {step === TIME_STEP && doctor && (
              <TimePicker
                doctor={doctor}
                date={date}
                timeSlot={timeSlot}
                onChange={(day, slot) => {
                  setError("");
                  dispatch(setDateTime({ date: day, timeSlot: slot }));
                }}
              />
            )}

            {step === LAST_STEP && (
              <div className="rise grid gap-5 sm:grid-cols-2">
                <label className="field-label">
                  Full name
                  <input
                    required
                    autoComplete="name"
                    value={patient.name}
                    onChange={(event) => change({ name: event.target.value })}
                    className="field"
                  />
                </label>
                <label className="field-label">
                  Phone
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    value={patient.phone}
                    onChange={(event) => change({ phone: event.target.value })}
                    className="field"
                  />
                </label>
                <label className="field-label">
                  Email
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={patient.email}
                    onChange={(event) => change({ email: event.target.value })}
                    className="field"
                  />
                </label>
                <label className="flex min-h-12 items-center gap-3 self-end font-semibold">
                  <input
                    type="checkbox"
                    checked={patient.isNewPatient}
                    onChange={(event) => change({ isNewPatient: event.target.checked })}
                    className="size-5.5 accent-accent"
                  />
                  I am a new patient
                </label>
                <label className="field-label sm:col-span-2">
                  What bothers you? (optional)
                  <textarea
                    rows={4}
                    value={patient.notes}
                    onChange={(event) => change({ notes: event.target.value })}
                    className="field resize-y"
                  />
                </label>
              </div>
            )}

            <div className="mt-auto flex justify-between gap-3">
              <button
                type="button"
                onClick={goBack}
                disabled={isLoading}
                className={cn("site-button bg-pale", step === 1 && "invisible")}
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!isReady || isLoading}
                className="site-button bg-accent text-white"
              >
                {step < LAST_STEP ? "Continue" : isLoading ? "Booking" : "Confirm booking"}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
