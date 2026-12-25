"use client";

import { Loader2 } from "lucide-react";
import {
  type Tracking,
  useGetTrackingQuery,
} from "@/src/redux/features/queue/queueApi";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";

const formatWait = (minutes: number) => {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${rest ? ` ${rest} min` : ""}`;
};

const getMessage = (tracking: Tracking) => {
  if (tracking.status === "Cancelled") {
    return "This appointment was cancelled. Please contact the clinic to book again.";
  }
  if (tracking.phase === "upcoming") {
    return "Open this page again on the day of your appointment to follow the queue.";
  }
  if (tracking.queueStatus === "done") {
    return "Your visit is complete. Thank you for coming.";
  }
  if (tracking.phase === "past") return "This appointment day has passed.";
  if (tracking.queueStatus === "in_progress") {
    return "It is your turn. Please go in to the doctor.";
  }
  if (tracking.queueStatus === "skipped") {
    return "Your turn was skipped. Please speak to reception to rejoin the queue.";
  }
  if (tracking.queueStatus === "waiting") {
    return "Please tell reception when you arrive, so the doctor can call you.";
  }
  return tracking.peopleAhead === 0
    ? "You are next. Please stay close to the doctor's room."
    : "You are checked in. Please wait for your number.";
};

export default function TrackPage({ token }: { token: string }) {
  const { data, error, isLoading } = useGetTrackingQuery(token, {
    pollingInterval: 15000,
    refetchOnMountOrArgChange: true,
  });
  const isUnknownLink = !!error && "status" in error && error.status === 404;

  if (isLoading) {
    return (
      <div className="flex justify-center py-40">
        <Loader2 className="w-10 h-10 animate-spin text-primary/40" />
      </div>
    );
  }

  if (!data || isUnknownLink) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center">
        <h1 className="text-2xl font-heading font-bold mb-3">
          {isUnknownLink ? "This link is not valid" : "Could not load the queue"}
        </h1>
        <p className="text-muted-foreground">
          {isUnknownLink
            ? "Please check the link in your email, or ask the clinic for a new one."
            : "Please check your internet connection. We will keep trying."}
        </p>
      </div>
    );
  }

  const isLive = data.nowServing !== undefined;
  const isInLine = data.peopleAhead !== undefined;

  return (
    <div className="max-w-md mx-auto px-6 py-12">
      <h1 className="text-2xl font-heading font-bold">{data.doctorName}</h1>
      <p className="text-muted-foreground mt-1">
        {formatAppointmentDay(data.date)}
        {!data.isWalkIn && ` at ${data.timeSlot}`}
      </p>

      <div className="glass-card rounded-3xl p-8 mt-8">
        <div className={isLive ? "grid grid-cols-2 text-center" : "text-center"}>
          <div>
            <p className="text-sm text-muted-foreground">Your serial</p>
            <p className="text-6xl font-bold text-primary tabular-nums mt-1">
              {data.serial ?? "–"}
            </p>
          </div>
          {isLive && (
            <div>
              <p className="text-sm text-muted-foreground">Now serving</p>
              <p className="text-6xl font-bold tabular-nums mt-1">
                {data.nowServing ?? "–"}
              </p>
            </div>
          )}
        </div>

        <p role="status" className="text-center font-medium mt-8">
          {getMessage(data)}
        </p>

        {isInLine && (
          <dl className="mt-8 pt-6 border-t border-border space-y-3">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Patients before you</dt>
              <dd className="font-semibold tabular-nums">{data.peopleAhead}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Estimated wait</dt>
              <dd className="font-semibold tabular-nums">
                {data.estimatedWaitMinutes
                  ? `About ${formatWait(data.estimatedWaitMinutes)}`
                  : "Less than a minute"}
              </dd>
            </div>
          </dl>
        )}
      </div>

      {!!data.delayMinutes && isInLine && (
        <p className="mt-4 rounded-2xl bg-amber-50 text-amber-800 px-5 py-4 text-sm">
          The doctor is running about {formatWait(data.delayMinutes)} late.
        </p>
      )}
      {isLive && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {error
            ? "Connection lost. These numbers may be out of date."
            : "Updates by itself. Wait times are estimates and can change."}
        </p>
      )}
    </div>
  );
}
