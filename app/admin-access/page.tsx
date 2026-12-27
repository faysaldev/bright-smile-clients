"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import AddBookingForm from "@/src/components/admin/AddBookingForm";
import BookingChip from "@/src/components/admin/BookingChip";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import WeekChart from "@/src/components/admin/WeekChart";
import QueueTeeth from "@/src/components/site/QueueTeeth";
import { useUpdateAppointmentStatusMutation } from "@/src/redux/features/appointments/appointmentsApi";
import { useViewInquiriesQuery } from "@/src/redux/features/contact/contactApi";
import { useGetDashboardStatsQuery } from "@/src/redux/features/dashboard/dashboardApi";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import { useGetQueueQuery } from "@/src/redux/features/queue/queueApi";
import type { Booking, Dashboard } from "@/src/lib/adminTypes";
import { formatAppointmentWeekday } from "@/src/lib/appointmentDate";
import { WEEKDAYS } from "@/src/lib/doctorSchedule";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { getQueueTeeth } from "@/src/lib/queueTeeth";

const formatWhen = ({ date, timeSlot }: Booking) =>
  `${formatAppointmentWeekday(date)}, ${timeSlot}`;

export default function DashboardPage() {
  const [isAdding, setIsAdding] = useState(false);
  const { data, isError, refetch } = useGetDashboardStatsQuery(undefined, {
    refetchOnMountOrArgChange: true,
    pollingInterval: 60000,
  });

  return (
    <>
      <PageHeader title={`${WEEKDAYS[new Date().getDay()]} at the clinic`}>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="site-button site-button-sm bg-accent text-white"
        >
          Add booking
        </button>
      </PageHeader>
      <div className="flex flex-col gap-5">
        <Queues />
        {data ? (
          <>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <NeedsAnswer unconfirmed={data.unconfirmed} />
              <section aria-labelledby="week" className="admin-panel flex flex-col gap-6 p-6">
                <h2 id="week" className="admin-heading">Patients seen this week</h2>
                <WeekChart week={data.week} />
              </section>
            </div>
            <Stats stats={data.stats} />
            <NextBookings bookings={data.nextBookings} />
          </>
        ) : (
          <ListState isError={isError} onRetry={refetch} />
        )}
      </div>
      {isAdding && (
        <Drawer title="Add a booking" onClose={() => setIsAdding(false)}>
          <AddBookingForm onClose={() => setIsAdding(false)} />
        </Drawer>
      )}
    </>
  );
}

function Queues() {
  const { data: doctors } = useGetAllDoctorsQuery();
  if (!doctors?.length) return null;
  return (
    <section aria-label="The queues now" className="rounded-3xl bg-foam p-[clamp(1.25rem,3vw,2rem)]">
      <div className="grid gap-8 sm:grid-cols-[repeat(auto-fit,minmax(17rem,1fr))]">
        {doctors.map(({ _id, name }) => (
          <DoctorQueue key={_id} doctorId={_id} name={name} />
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px]">Teal is with the doctor, white is waiting, dashed has not arrived.</p>
        <Link href="/admin-access/queue" className="site-button site-button-sm bg-foreground text-white">
          Open live queue
        </Link>
      </div>
    </section>
  );
}

function DoctorQueue({ doctorId, name }: { doctorId: string; name: string }) {
  const { data: queue, isError } = useGetQueueQuery(doctorId, {
    pollingInterval: 15000,
    refetchOnMountOrArgChange: true,
  });
  const patients = queue?.patients.length;
  const isLate = !!queue?.delayMinutes;

  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="truncate text-lg font-semibold tracking-tight">{name}</h2>
        <p className={isLate ? "shrink-0 text-sm font-semibold text-wine" : "shrink-0 text-sm text-mute"}>
          {isLate
            ? `${queue.delayMinutes} minutes late`
            : queue && (queue.isWorkingDay ? "On time" : "Day off")}
        </p>
      </div>
      <QueueTeeth
        label={`The queue of ${name}`}
        className="h-21 [--tooth:2.9rem]"
        teeth={queue ? getQueueTeeth(queue, 8) : []}
        fill={patients ? 0 : 7}
      />
      {(isError || patients === 0) && (
        <p className="text-sm text-mute">
          {isError ? "This queue did not load." : "No patients today."}
        </p>
      )}
    </div>
  );
}

function NeedsAnswer({ unconfirmed }: { unconfirmed: Booking[] }) {
  const { data: messages } = useViewInquiriesQuery();
  const [updateStatus, { isLoading }] = useUpdateAppointmentStatusMutation();
  const open = messages?.filter(({ status }) => status !== "replied") ?? [];

  const confirm = async ({ _id, patientInfo }: Booking) => {
    try {
      await updateStatus({ id: _id, status: "Confirmed" }).unwrap();
      toast.success(`The booking of ${patientInfo.name} is confirmed`);
    } catch (error) {
      toast.error(getErrorMessage(error, "The booking did not change. Please try again."));
    }
  };

  return (
    <section aria-labelledby="needs-answer" className="admin-panel p-6">
      <h2 id="needs-answer" className="admin-heading">Needs an answer</h2>
      {!unconfirmed.length && !open.length ? (
        <p className="mt-3 text-mute">Every booking is confirmed and every message is answered.</p>
      ) : (
        <ul className="mt-3">
          {unconfirmed.slice(0, 3).map((booking) => (
            <AnswerRow
              key={booking._id}
              name={booking.patientInfo.name}
              detail={`${booking.serviceId?.title ?? "Visit"}, ${formatWhen(booking)}`}
            >
              <button
                type="button"
                disabled={isLoading}
                aria-label={`Confirm the booking of ${booking.patientInfo.name}`}
                onClick={() => confirm(booking)}
                className="site-button site-button-sm bg-pale"
              >
                Confirm
              </button>
            </AnswerRow>
          ))}
          {open.slice(0, 2).map(({ _id, name, subject }) => (
            <AnswerRow key={_id} name={name} detail={subject}>
              <Link
                href={`/admin-access/contact?message=${_id}`}
                aria-label={`Read and answer the message from ${name}`}
                className="site-button site-button-sm bg-pale"
              >
                Reply
              </Link>
            </AnswerRow>
          ))}
        </ul>
      )}
    </section>
  );
}

function AnswerRow({
  name,
  detail,
  children,
}: {
  name: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-4 border-t border-line py-3.5">
      <p className="min-w-0">
        <strong className="block truncate font-semibold">{name}</strong>
        <span className="block truncate text-sm text-mute">{detail}</span>
      </p>
      {children}
    </li>
  );
}

function Stats({ stats }: { stats: Dashboard["stats"] }) {
  const items = [
    ["Bookings this month", stats.bookings],
    ["New patients this month", stats.newPatients],
    ["Estimated income this month", `$${stats.estimatedIncome.toLocaleString("en-US")}`],
    ["Average rating", stats.averageRating ?? "None yet"],
  ];
  return (
    <section aria-label="This month" className="admin-panel p-6">
      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label} className="flex flex-col justify-between">
            <dt className="text-sm text-mute">{label}</dt>
            <dd className="mt-1 text-[1.75rem] leading-9 font-semibold tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-mute">
        Income counts the lowest price of each completed visit.
      </p>
    </section>
  );
}

function NextBookings({ bookings }: { bookings: Booking[] }) {
  return (
    <section aria-labelledby="next-bookings" className="mt-2">
      <h2 id="next-bookings" className="admin-heading mb-3">Next bookings</h2>
      {bookings.length === 0 ? (
        <p className="admin-panel p-6 text-mute">Nobody is booked yet.</p>
      ) : (
        <div className="admin-panel overflow-hidden">
          <table aria-labelledby="next-bookings" className="admin-table">
            <thead>
              <tr>
                <th scope="col">Patient</th>
                <th scope="col">Treatment</th>
                <th scope="col">Dentist</th>
                <th scope="col">When</th>
                <th scope="col" className="w-36">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id}>
                  <td className="font-semibold">{booking.patientInfo.name}</td>
                  <td>{booking.serviceId?.title ?? "Deleted treatment"}</td>
                  <td>{booking.doctorId?.name ?? "Deleted doctor"}</td>
                  <td>{formatWhen(booking)}</td>
                  <td><BookingChip status={booking.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
