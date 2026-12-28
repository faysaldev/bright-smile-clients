"use client";

import { Eyebrow } from "@/src/components/site/icons";
import Image from "next/image";
import Link from "next/link";
import QueueTeeth, { type QueueTooth } from "@/src/components/site/QueueTeeth";
import { formatAppointmentDay } from "@/src/lib/appointmentDate";
import { numberWord } from "@/src/lib/utils";
import {
  type Tracking,
  useGetTrackingQuery,
} from "@/src/redux/features/queue/queueApi";

const TEETH_SHOWN = 8;

const formatWait = (minutes: number) => {
  if (minutes < 1) return "Under 1 min";
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} hr${rest ? ` ${rest} min` : ""}`;
};

const getMessage = (tracking: Tracking) => {
  const { phase, queueStatus, peopleAhead = 0 } = tracking;
  if (tracking.status === "Cancelled") {
    return {
      title: "This booking is cancelled",
      text: "Please contact the clinic if you want another time.",
    };
  }
  if (phase === "upcoming") {
    return {
      title: "See you soon",
      text: "Open this page again on the day of your appointment to follow the queue.",
    };
  }
  if (queueStatus === "done") {
    return { title: "All done", text: "Your visit is complete. Thank you for coming." };
  }
  if (phase === "past") {
    return {
      title: "This day has passed",
      text: "Please contact the clinic if you want another time.",
    };
  }
  if (queueStatus === "in_progress") {
    return { title: "Your turn", text: "Please go in to the doctor now." };
  }
  if (queueStatus === "skipped") {
    return {
      title: "Your turn was skipped",
      text: "Please speak to reception to join the queue again.",
    };
  }

  const title =
    peopleAhead === 0 ? "You are next" : `${numberWord(peopleAhead)} ahead of you`;
  if (queueStatus === "waiting") {
    return {
      title,
      text: "Please tell reception when you arrive, so the doctor can call you.",
    };
  }
  return {
    title,
    text:
      peopleAhead === 0
        ? "Please stay close to the doctor’s room."
        : "You are checked in. Please wait for your number.",
  };
};

/** Who is with the doctor, everyone before this patient, then the patient. */
const getTeeth = ({
  serial,
  nowServing,
  queueStatus,
  aheadSerials = [],
}: Tracking): QueueTooth[] => {
  const teeth: QueueTooth[] = [];
  if (nowServing && queueStatus !== "in_progress") {
    teeth.push({ serial: nowServing, state: "now" });
  }
  const space = TEETH_SHOWN - teeth.length - 1;
  for (const ahead of aheadSerials.slice(-space)) {
    teeth.push({ serial: ahead, state: "here" });
  }
  return [...teeth, { serial: serial!, state: "you" }];
};

export default function TrackPage({
  token,
  phone,
  phoneHref,
}: {
  token: string;
  phone: string;
  phoneHref: string;
}) {
  const { data, error, isLoading } = useGetTrackingQuery(token, {
    pollingInterval: 15000,
    refetchOnMountOrArgChange: true,
  });
  const isUnknownLink = !!error && "status" in error && error.status === 404;
  const isKnown = !!data && !isUnknownLink;
  const isLive = isKnown && data.nowServing !== undefined;
  const isInLine = isKnown && data.peopleAhead !== undefined;

  // A finished or skipped visit has no place in the row
  const hasPlace = isInLine || (isLive && data.queueStatus === "in_progress");

  const message = isKnown
    ? getMessage(data)
    : isLoading
      ? null
      : isUnknownLink
        ? {
            title: "This link is not valid",
            text: "Please check the link in your email, or ask the clinic for a new one.",
          }
        : {
            title: "The queue did not load",
            text: "Please check your internet connection. We will keep trying.",
          };

  const facts: [string, React.ReactNode][] = isKnown
    ? [["Your serial", data.serial ?? "None"]]
    : [];
  if (hasPlace) facts.push(["Now serving", data.nowServing ?? "No one yet"]);
  if (isInLine) {
    facts.push(
      ["Before you", data.peopleAhead],
      ["Estimated wait", formatWait(data.estimatedWaitMinutes ?? 0)],
    );
  }

  return (
    <div className="lagoon-light gutter flex min-h-svh flex-col gap-8 py-7 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-foreground/20 pb-6">
        <Link href="/" className="flex min-h-11 items-center">
          <Image src="/smile-cue.svg" alt="Smile Cue" width={1252} height={256} className="h-auto w-40" />
        </Link>
        {isKnown && (
          <p>
            <strong className="font-semibold">{data.doctorName}</strong>,{" "}
            {data.phase === "today" ? "today" : formatAppointmentDay(data.date)}
            {!data.isWalkIn && ` at ${data.timeSlot}`}
          </p>
        )}
      </header>

      <div className={isKnown ? "my-auto grid items-center gap-9 lg:grid-cols-[.9fr_1.1fr] lg:gap-[5vw]" : "my-auto"}>
        <div role="status" className="space-y-5">
          <Eyebrow>Your place in the queue</Eyebrow>
          {message ? (
            <>
              <h1
                key={message.title}
                className="rise page-title max-w-[14ch]"
              >
                {message.title}
              </h1>
              <p className="max-w-125 text-xl leading-snug text-mute">{message.text}</p>
              {isKnown && data.prescriptionToken && (
                <Link href={`/p/${data.prescriptionToken}`} className="site-button min-h-14 bg-accent text-white">
                  Open my prescription
                </Link>
              )}
              {isInLine && !!data.delayMinutes && (
                <p className="w-fit rounded-xl bg-white px-4 py-3 font-semibold">
                  The doctor is running about {formatWait(data.delayMinutes)} late.
                </p>
              )}
            </>
          ) : (
            <p className="lead">Loading your place in the queue</p>
          )}
        </div>

        {isKnown && (
          <div className="lagoon-deep page-enter queue-demo space-y-7 rounded-3xl p-5 sm:p-10">
            {hasPlace && data.serial !== null && (
              <QueueTeeth
                teeth={getTeeth(data)}
                fill={TEETH_SHOWN}
                className="h-[calc(var(--tooth)*1.86)] [--tooth:clamp(2.25rem,9vw,4.75rem)]! lg:[--tooth:4.5vw]!"
              />
            )}
            <dl className="grid grid-cols-2 gap-5">
              {facts.map(([label, value]) => (
                <div key={label} className="border-t border-white/25 pt-3">
                  <dt className="text-mist">{label}</dt>
                  <dd className="mt-1 text-2xl leading-tight font-medium tracking-tight tabular-nums sm:text-4xl">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      <p className="text-sm text-mute">
        {hasPlace &&
          (error
            ? "Connection lost. These numbers may be out of date. "
            : "Updates by itself. Wait times are estimates and can change. ")}
        Questions? Call{" "}
        <a href={phoneHref} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{phone}</a>.
      </p>
    </div>
  );
}
