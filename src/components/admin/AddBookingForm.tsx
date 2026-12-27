"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import CopyLinkButton from "@/src/components/admin/CopyLinkButton";
import FormError from "@/src/components/admin/FormError";
import {
  useCheckAvailabilityQuery,
  useCreateAppointmentMutation,
} from "@/src/redux/features/appointments/appointmentsApi";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import { useGetAllServicesQuery } from "@/src/redux/features/services/servicesApi";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import { formatAppointmentDay, toDayString } from "@/src/lib/appointmentDate";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getText } from "@/src/lib/formText";
import { getTrackingLink } from "@/src/lib/trackingLink";

const BookingDownloadButton = dynamic(
  () => import("@/src/components/booking/BookingDownloadButton"),
  { ssr: false },
);

export default function AddBookingForm({ onClose }: { onClose: () => void }) {
  const { data: services } = useGetAllServicesQuery();
  const { data: doctors } = useGetAllDoctorsQuery();
  const { data: settings } = useGetSettingsQuery();
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const [createAppointment, { isLoading, data: booked, originalArgs: booking }] =
    useCreateAppointmentMutation();

  const { currentData, isError: isTimesError } = useCheckAvailabilityQuery(
    { doctorId, date },
    { skip: !doctorId || !date, refetchOnMountOrArgChange: true },
  );
  const times: string[] | undefined = currentData?.availableSlots;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    try {
      await createAppointment({
        serviceId: getText(form, "serviceId"),
        doctorId,
        date,
        timeSlot: getText(form, "timeSlot"),
        patientInfo: {
          name: getText(form, "name"),
          phone: getText(form, "phone"),
          email: getText(form, "email"),
          isNewPatient: form.has("isNewPatient"),
          notes: getText(form, "notes"),
        },
      }).unwrap();
    } catch (failure) {
      setError(getErrorMessage(failure, "The booking could not be saved. Please try again."));
    }
  };

  if (booked && booking) {
    const { patientInfo, timeSlot } = booking;
    return (
      <div role="status" className="flex flex-col gap-6">
        <div className="rounded-3xl bg-foam p-8">
          <p>{patientInfo.name} is number</p>
          <p className="mt-3 text-[7rem] leading-[0.85] font-semibold tracking-tighter text-accent">
            {booked.serial}
          </p>
          <p className="mt-5">{formatAppointmentDay(booking.date)}, {timeSlot}</p>
        </div>
        <CopyLinkButton token={booked.trackingToken} />
        <BookingDownloadButton
          data={{
            patientName: patientInfo.name,
            patientEmail: patientInfo.email,
            patientPhone: patientInfo.phone,
            service: services?.find(({ _id }) => _id === booking.serviceId)?.title ?? "",
            doctor: doctors?.find(({ _id }) => _id === booking.doctorId)?.name ?? "",
            date: formatAppointmentDay(booking.date),
            time: timeSlot,
            serial: booked.serial,
            trackingUrl: getTrackingLink(booked.trackingToken),
          }}
          clinic={getClinicInfo(settings)}
          className="site-button bg-pale"
        />
        <button type="button" onClick={onClose} className="site-button bg-accent text-white">
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="field-label">
        Patient name
        <input name="name" required autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Phone
        <input name="phone" type="tel" required autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Email
        <input name="email" type="email" required autoComplete="off" className="field" />
      </label>
      <label className="field-label">
        Treatment
        <select name="serviceId" required defaultValue="" className="field">
          <option value="" disabled>Choose a treatment</option>
          {services?.map(({ _id, title }) => (
            <option key={_id} value={_id}>{title}</option>
          ))}
        </select>
      </label>
      <label className="field-label">
        Dentist
        <select
          required
          value={doctorId}
          onChange={(event) => setDoctorId(event.target.value)}
          className="field"
        >
          <option value="" disabled>Choose a dentist</option>
          {doctors?.map(({ _id, name }) => (
            <option key={_id} value={_id}>{name}</option>
          ))}
        </select>
      </label>
      <label className="field-label">
        Day
        <input
          type="date"
          required
          min={toDayString(new Date())}
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="field"
        />
      </label>
      <div>
        <label className="field-label">
          Time
          {/* A new day or dentist starts with no time chosen */}
          <select
            key={`${doctorId} ${date}`}
            name="timeSlot"
            required
            defaultValue=""
            disabled={!times?.length}
            className="field disabled:bg-sand disabled:text-mute"
          >
            <option value="" disabled>Choose a time</option>
            {times?.map((time) => <option key={time}>{time}</option>)}
          </select>
        </label>
        <p aria-live="polite" className="mt-2 text-sm text-mute">
          {!doctorId || !date
            ? "Choose the dentist and the day first."
            : isTimesError
              ? "The free times did not load. Choose the day again."
              : times?.length === 0 && "There is no free time on this day. Choose another day."}
        </p>
      </div>
      <label className="field-label">
        Notes (optional)
        <textarea name="notes" rows={3} className="field" />
      </label>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="isNewPatient" defaultChecked className="admin-check" />
        This is their first visit
      </label>
      <FormError message={error} />
      <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
        {isLoading ? "Saving" : "Save booking"}
      </button>
    </form>
  );
}
