"use client";

import PersonCell from "@/src/components/admin/PersonCell";
import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight, CalendarDays, CalendarPlus, ChartNoAxesColumn, Check,
  CircleDollarSign, Inbox, Mail, Star, UserRound, UserRoundPlus,
} from "lucide-react";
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
      <PageHeader title="Clinic overview" subtitle={new Date().toLocaleDateString("en-US", {
        weekday: "long", month: "long", day: "numeric", year: "numeric",
      })}>
        <button type="button" onClick={() => setIsAdding(true)}
          className="site-button bg-accent text-white">
          <CalendarPlus aria-hidden="true" /> Add booking
        </button>
      </PageHeader>
      <div className="overview">
        {data && <Stats stats={data.stats} />}
        <Queues />
        {data ? (
          <>
            <div className="overview-pair grid items-start xl:grid-cols-2 xl:items-stretch">
              <NeedsAnswer unconfirmed={data.unconfirmed} />
              <section aria-labelledby="week" className="admin-panel flex w-full flex-col gap-6 p-5 sm:p-6">
                <h2 id="week" className="admin-heading flex items-center gap-3">
                  <ChartNoAxesColumn className="text-accent" size={22} aria-hidden="true" />
                  Patients seen this week
                </h2>
                <WeekChart week={data.week} />
              </section>
            </div>
            <NextBookings bookings={data.nextBookings} />
          </>
        ) : <ListState isError={isError} onRetry={refetch} />}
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
    <section aria-label="The queues now" className="queue-overview lagoon-deep">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="admin-heading flex items-center gap-3">
          <span className="queue-signal" aria-hidden="true" />Live queue
        </h2>
        <Link href="/admin-access/queue" className="site-button site-button-sm bg-seafoam text-foreground">
          Open live queue <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
        {doctors.map(({ _id, name, image }) => (
          <DoctorQueue key={_id} doctorId={_id} name={name} image={image} />
        ))}
      </div>
      <div className="queue-key">
        <span>With doctor</span><span>Waiting</span><span>Not here yet</span><span>Done</span>
      </div>
    </section>
  );
}

function DoctorQueue({ doctorId, name, image }: { doctorId: string; name: string; image?: string }) {
  const { data: queue, isError } = useGetQueueQuery(doctorId, {
    pollingInterval: 15000,
    refetchOnMountOrArgChange: true,
  });
  const patients = queue?.patients.length;
  const isLate = !!queue?.delayMinutes;

  return (
    <div className="min-w-0">
      <div className="mb-3 flex items-center gap-3">
        <div className="staff-avatar relative overflow-hidden bg-foam">
          {image ? <Image src={image} alt="" fill sizes="40px" className="object-cover object-top" />
            : <UserRound size={19} aria-hidden="true" />}
        </div>
        <div className="min-w-0">
          <h3 className="font-medium tracking-tight">{name}</h3>
          <p className={isLate ? "text-sm text-amber" : "text-sm text-mist"}>
            {isError ? "Connection lost" : isLate ? `${queue.delayMinutes} minutes late`
              : queue ? (queue.isWorkingDay ? "On time" : "Day off") : "Loading…"}
          </p>
        </div>
      </div>
      <QueueTeeth
        label={`The queue of ${name}`}
        className="h-19 [--tooth:2.45rem]"
        teeth={queue ? getQueueTeeth(queue, 8) : []}
        fill={8}
      />
      {(isError || patients === 0) && (
        <p className="text-sm text-mist">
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
    <section aria-labelledby="needs-answer" className="admin-panel p-5 sm:p-6">
      <h2 id="needs-answer" className="admin-heading flex items-center gap-3">
        <Inbox size={22} className="text-accent" aria-hidden="true" />Needs an answer
        <span className="chip bg-pale text-accent">{unconfirmed.length + open.length}</span>
      </h2>
      {!unconfirmed.length && !open.length ? (
        <p className="mt-6 flex items-start gap-3 text-mute"><Check size={20} className="shrink-0 text-accent" aria-hidden="true" />Every booking is confirmed and every message is answered.</p>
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
            <AnswerRow isMessage key={_id} name={name} detail={subject}>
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
  isMessage,
  name,
  detail,
  children,
}: {
  isMessage?: boolean;
  name: string;
  detail: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-t border-line py-3 last:pb-0">
      <span className="staff-avatar hidden bg-pale sm:grid">
        {isMessage ? <Mail size={18} aria-label="Message" /> : <CalendarDays size={18} aria-label="Booking" />}
      </span>
      <p className="min-w-0 flex-1 basis-30">
        <strong className="block font-medium">{name}</strong>
        <span className="block text-sm text-mute">{detail}</span>
      </p>
      {children}
    </li>
  );
}

function Stats({ stats }: { stats: Dashboard["stats"] }) {
  const items = [
    { label: "Bookings this month", value: stats.bookings, icon: CalendarDays },
    { label: "New patients this month", value: stats.newPatients, icon: UserRoundPlus },
    { label: "Est. income this month", value: `$${stats.estimatedIncome.toLocaleString("en-US")}`, icon: CircleDollarSign },
    { label: "Average rating", value: stats.averageRating ?? "None yet", icon: Star },
  ];
  return (
    <section aria-label="This month">
      <dl className="overview-stats admin-panel">
        {items.map(({ label, value, icon: Icon }) => (
          <div key={label}>
            <dt><Icon size={18} strokeWidth={1.8} aria-hidden="true" />{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 px-1 text-xs text-mute">Income counts the lowest price of each completed visit.</p>
    </section>
  );
}

function NextBookings({ bookings }: { bookings: Booking[] }) {
  return (
    <section aria-labelledby="next-bookings" className="mt-2">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="next-bookings" className="admin-heading">Next bookings</h2>
        <Link className="page-link text-sm text-accent" href="/admin-access/booking">All bookings <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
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
                  <td className="font-semibold">
                    <PersonCell name={booking.patientInfo.name}>{booking.patientInfo.name}</PersonCell>
                  </td>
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
