"use client";

import { useState } from "react";
import Filters from "@/src/components/admin/Filters";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { useDelayed } from "@/src/hooks/useDelayed";
import { usePageNumber } from "@/src/hooks/usePageNumber";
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

const getModules = (filter: string) =>
  Object.keys(AREAS).filter((module) => AREAS[module].filter === filter).join();

const byDay = (logs: ActivityLog[]) => {
  const days = new Map<string, ActivityLog[]>();
  for (const log of logs) {
    const day = formatPastDay(log.createdAt);
    days.set(day, [...(days.get(day) ?? []), log]);
  }
  return [...days];
};

export default function ActivityPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Everything");
  const [search, setSearch] = useState("");

  const text = useDelayed(search.trim());
  const { page, openPage, startAgain } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetActivityLogsQuery(
    {
      page,
      ...(filter !== "Everything" && { modules: getModules(filter) }),
      ...(text && { search: text }),
    },
    { refetchOnMountOrArgChange: true },
  );
  const logs = data?.items;

  return (
    <>
      <PageHeader title="Activity" subtitle="Every change, with the newest first" />
      <Filters
        label="Area"
        options={FILTERS}
        value={filter}
        onChange={(value) => {
          setFilter(value);
          startAgain();
        }}
        search={search}
        onSearch={(value) => {
          setSearch(value);
          startAgain();
        }}
        searchLabel="Search activity"
      />
      {!logs?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            logs &&
            (text || filter !== "Everything" ? "Nothing matches this search." : "Nothing has happened yet.")
          }
        />
      ) : (
        <div aria-busy={!currentData} className="flex flex-col gap-4">
          {byDay(logs).map(([day, entries]) => (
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
      <Pager list={data} label="changes" onOpen={openPage} />
    </>
  );
}
