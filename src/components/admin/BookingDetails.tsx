"use client";

import dynamic from "next/dynamic";
import BookingChip from "@/src/components/admin/BookingChip";
import CopyLinkButton from "@/src/components/admin/CopyLinkButton";
import { useGetSettingsQuery } from "@/src/redux/features/settings/settingsApi";
import type { Booking } from "@/src/lib/adminTypes";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import { getClinicInfo } from "@/src/lib/clinicSettings";
import { getTrackingLink } from "@/src/lib/trackingLink";

const BookingDownloadButton = dynamic(
  () => import("@/src/components/booking/BookingDownloadButton"),
  { ssr: false },
);

export default function BookingDetails({ booking }: { booking: Booking }) {
  const { data: settings } = useGetSettingsQuery();
  const { patientInfo, serial, trackingToken, serviceId, doctorId } = booking;
  const day = formatAppointmentDay(booking.date);
  const rows = [
    ["Phone", patientInfo.phone],
    ["Email", patientInfo.email],
    ["Treatment", serviceId?.title],
    ["Dentist", doctorId?.name],
    ["Day", day],
    ["Time", booking.isWalkIn ? "Walk in" : booking.timeSlot],
    ["Number", serial],
    ["First visit", patientInfo.isNewPatient ? "Yes" : "No"],
    ["Notes", patientInfo.notes],
  ].filter(([, value]) => value);

  return (
    <div className="flex flex-col gap-6">
      <div className="self-start"><BookingChip status={booking.status} /></div>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 border-t border-line py-3.5">
            <dt className="text-mute">{label}</dt>
            <dd className="min-w-0 text-right wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
      {trackingToken && <CopyLinkButton token={trackingToken} />}
      <BookingDownloadButton
        data={{
          patientName: patientInfo.name,
          patientEmail: patientInfo.email,
          patientPhone: patientInfo.phone,
          service: serviceId?.title ?? "",
          doctor: doctorId?.name ?? "",
          date: day,
          time: booking.timeSlot,
          serial,
          trackingUrl: trackingToken && getTrackingLink(trackingToken),
        }}
        clinic={getClinicInfo(settings)}
        className="site-button bg-pale"
      />
    </div>
  );
}
