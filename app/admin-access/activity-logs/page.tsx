"use client";

import { useState } from "react";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import { useGetActivityLogsQuery } from "@/src/redux/features/dashboard/dashboardApi";
import type { ActivityLog } from "@/src/lib/adminTypes";
import { formatPastDay, formatTime } from "@/src/lib/appointmentDate";

const FILTERS = ["Everything", "Bookings", "Queue", "Messages", "Content"] as const;

// Which part of the panel each kind of entry belongs to
const AREAS: Record<string, { label: string; filter?: (typeof FILTERS)[number] }> = {
  Appointment: { label: "Bookings", filter: "Bookings" },
  Queue: { label: "Queue", filter: "Queue" },
  Contact: { label: "Messages", filter: "Messages" },
  Service: { label: "Treatments", filter: "Content" },
  Doctor: { label: "Doctors", filter: "Content" },
  Blog: { label: "Articles", filter: "Content" },
  Testimonial: { label: "Stories", filter: "Content" },
  Setting: { label: "Settings" },
  Staff: { label: "Staff" },
};

const byDay = (logs: ActivityLog[]) => {
  const days = new Map<string, ActivityLog[]>();
  for (const log of logs) {
    const day = formatPastDay(log.createdAt);
    days.set(day, [...(days.get(day) ?? []), log]);
  }
  return [...days];
};

export default function ActivityPage() {
  const { data: logs, isError, refetch } = useGetActivityLogsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Everything");
  const [search, setSearch] = useState("");

  const text = search.trim().toLowerCase();
  const shown = logs?.filter(
    ({ module, details, performedBy }) =>
      (filter === "Everything" || AREAS[module]?.filter === filter) &&
      `${performedBy?.name ?? ""} ${details}`.toLowerCase().includes(text),
  );

  return (
    <>
      <PageHeader title="Activity" subtitle="The latest 200 changes" />
      <Filters
        label="Area"
        options={FILTERS}
        value={filter}
        onChange={setFilter}
        search={search}
        onSearch={setSearch}
        searchLabel="Search activity"
      />
      {!shown?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            shown && (logs?.length ? "Nothing matches this search." : "Nothing has happened yet.")
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {byDay(shown).map(([day, entries]) => (
            <section key={day} aria-label={day} className="admin-panel px-6 py-5">
              <h2 className="admin-heading">{day}</h2>
              <ul className="mt-3">
                {entries.map(({ _id, createdAt, performedBy, details, module }) => (
                  <li
                    key={_id}
                    className="grid grid-cols-[1fr_auto] gap-x-5 gap-y-0.5 border-t border-line py-3.5 sm:grid-cols-[5.5rem_1fr_auto]"
                  >
                    <time dateTime={createdAt} className="text-mute">{formatTime(createdAt)}</time>
                    <p className="min-w-0 wrap-break-word max-sm:order-3 max-sm:col-span-2">
                      {performedBy ? (
                        <>
                          <strong className="font-semibold">{performedBy.name}</strong>{" "}
                          {details[0].toLowerCase() + details.slice(1)}
                        </>
                      ) : (
                        details
                      )}
                    </p>
                    <span className="chip self-start bg-pale text-accent">{AREAS[module]?.label ?? module}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
