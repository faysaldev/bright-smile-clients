"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, HeartPulse, Clock3, Stethoscope } from "lucide-react";
import { Eyebrow } from "@/src/components/site/icons";
import TreatmentIcon from "@/src/components/landing/TreatmentIcon";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import type { BookingDetails } from "@/src/components/booking/BookingPDF";
import BookingTransition from "@/src/components/booking/BookingTransition";
import TimePicker from "@/src/components/booking/TimePicker";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import type { getClinicInfo } from "@/src/lib/clinicSettings";
import type { PublicDoctor, PublicService } from "@/src/lib/publicData";
import { getTrackingLink } from "@/src/lib/trackingLink";
import { getTeethImage, getView } from "@/src/lib/treatments";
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
const choiceClass = "booking-choice relative border bg-white text-left";
const summaryIcons = [HeartPulse, Stethoscope, CalendarDays, Clock3];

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
  const errorRef = useRef<HTMLParagraphElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const view = booked ? "booked" : step;
  const shownView = useRef(view);

  // Announce each new step without an instant focus jump.
  useLayoutEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    headingRef.current?.focus({ preventScroll: true });
    if (window.scrollY > 0) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    }
  }, [view]);

  // A submission error can be a full screen above the submit button.
  useLayoutEffect(() => {
    if (error && step === LAST_STEP) errorRef.current?.scrollIntoView({ block: "nearest" });
  }, [error, step]);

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

  // On phones show completed steps only, so making a choice doesn't move the form.
  const showSummaryRow = (index: number) =>
    !!booked || step === LAST_STEP || index < step - 1 || (step === 1 && !!doctor && index === 1);

  const change = (changes: Partial<typeof patient>) =>
    dispatch(setPatientInfo({ ...patient, ...changes }));

  const goBack = () => {
    setError("");
    dispatch(setPrevStep());
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isReady || isLoading) return;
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
    <section className="booking-page page-top lagoon-light grid items-start gap-6 lg:min-h-svh lg:grid-cols-[.76fr_1.24fr] lg:gap-[5vw]">
      <aside className="min-w-0 lg:sticky lg:top-25">
        <BookingTransition>
          <Eyebrow className="max-lg:mb-2">{booked ? "Appointment booked" : "Book an appointment"}</Eyebrow>
          <h1 ref={headingRef} tabIndex={-1} className="page-title text-[clamp(2.5rem,4.6vw,5.5rem)] max-lg:text-[clamp(2rem,8.5vw,2.5rem)] outline-none">
            <span key={view}>{booked ? "See you soon." : STEPS[step - 1].heading}</span>
          </h1>
          <div className={cn("lagoon-deep mt-4 rounded-2xl px-4 py-1 lg:mt-9 lg:rounded-3xl lg:px-7 lg:py-3",
            !booked && step === 1 && !doctor && "max-lg:hidden")}>
            <dl>
              {summary.map(([label, value], index) => {
                const Icon = summaryIcons[index];
                return (
                  <div key={label} className={cn("flex items-start justify-between gap-3 border-b border-white/20 py-2 last:border-0 max-lg:text-sm lg:py-3.5",
                    !showSummaryRow(index) && "max-lg:hidden")}>
                    <dt className="flex shrink-0 items-center gap-2 text-mist"><Icon size={17} aria-hidden="true" />{label}</dt>
                    <dd key={value} className="booking-value text-right font-medium text-balance">{value || "Not chosen"}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          {!booked && <p className="mt-5 hidden max-w-100 text-mute lg:block">Booking is free. We’ll confirm your appointment by email.</p>}
        </BookingTransition>
      </aside>

      <div className="paper booking-paper flex min-w-0 flex-col lg:min-h-140">
        {booked ? (
          <div role="status" className="booking-success flex flex-1 flex-col items-center justify-center gap-6 text-center">
            <div className="overflow-hidden" aria-hidden="true">
              <div className="relative z-1 h-7 w-46 sm:h-9 sm:w-65 rounded-t-[18px] bg-seafoam" />
              <div className="drop mx-auto flex h-40 w-40 sm:h-52.5 sm:w-50 items-center justify-center rounded-[0_0_44%_44%/0_0_34%_34%] bg-accent text-[4.75rem] leading-none sm:text-[6rem] font-semibold tracking-tighter text-white tabular-nums">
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
              <a href={clinic.phoneHref} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                {clinic.phone}
              </a>
              .
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col gap-4 lg:gap-7">
            <ol aria-label="Steps" className="grid grid-cols-[1.32fr_1fr_1fr_1fr] gap-1.5 sm:grid-cols-4">
              {STEPS.map(({ name }, index) => (
                <li
                  key={name}
                  aria-current={index + 1 === step ? "step" : undefined}
                  className={cn("flex flex-col gap-2 text-xs font-medium sm:text-sm", index >= step && "text-mute")}
                >
                  <span aria-hidden="true" className="booking-track" data-filled={index < step} />
                  {name}
                </li>
              ))}
            </ol>

            {error && (
              <p ref={errorRef} role="alert" className="booking-value rounded-lg bg-rose px-4 py-3 text-wine">{error}</p>
            )}

            <BookingTransition step={step}>
              {step === 1 && (
                <div role="group" aria-label="Treatment" className="flex flex-col gap-2.5">
                  {services.map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      aria-pressed={item._id === serviceId}
                      onClick={() => dispatch(setService(item._id))}
                      className={cn(
                        choiceClass,
                        "flex min-h-19 items-center gap-2 rounded-2xl p-2.5 sm:min-h-22 sm:gap-5 sm:p-3 sm:pr-5",
                        item._id === serviceId ? "border-accent" : "border-line hover:border-line-strong",
                      )}
                    >
                      <span className="hidden h-17 w-22 shrink-0 items-center rounded-xl bg-pale px-2 sm:flex">
                        <Image
                          src={getTeethImage(`${item.slug} ${item.title}`)}
                          alt=""
                          sizes="96px"
                          className="max-h-15.5 w-full object-contain"
                        />
                      </span>
                      <span className="sm:hidden">
                        <TreatmentIcon view={getView(item.slug + " " + item.title)} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-[.9375rem] leading-snug font-medium tracking-tight sm:text-xl">{item.title}</span>
                        <span className="mt-1 flex flex-wrap gap-x-2 text-sm text-mute">
                          <span>{item.priceRange}</span>
                          <span>{item.duration}</span>
                        </span>
                      </span>
                      <span className="choice-tick" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div role="group" aria-label="Dentist" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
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
                      <span className="relative min-h-25 w-20 shrink-0 bg-pale sm:h-53 sm:w-full">
                        {item.image && (
                          <Image
                            src={item.image}
                            alt=""
                            fill
                            sizes="(min-width: 640px) 300px, 96px"
                            className="object-cover object-[50%_20%]"
                          />
                        )}
                      </span>
                      <span className="self-center p-3 pr-9 sm:self-start sm:pr-3">
                        <span className="block text-[1.0625rem] font-semibold">{item.name}</span>
                        <span className="text-sm text-mute">{item.role}</span>
                      </span>
                      <span className="choice-tick" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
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
                <div className="grid gap-5 sm:grid-cols-2">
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
            </BookingTransition>

            <div className={cn(
              "mt-auto flex flex-wrap justify-between gap-2 border-t border-line pt-3 lg:pt-5",
              step < LAST_STEP && "booking-actions",
            )}>
              <button
                type="button"
                onClick={goBack}
                disabled={isLoading}
                className={cn("site-button bg-pale max-sm:px-3", step === 1 && "hidden")}
              >
                <ArrowLeft size={17} aria-hidden="true" className="max-sm:hidden" /> Back
              </button>
              <button
                type="submit"
                disabled={!isReady || isLoading}
                className="booking-next site-button ml-auto max-lg:grow bg-accent text-white max-sm:px-3"
              >
                {step < LAST_STEP ? "Continue" : isLoading ? "Booking" : "Confirm booking"}
                {step < LAST_STEP && <ArrowRight size={18} aria-hidden="true" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
