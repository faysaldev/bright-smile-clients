import type { Dashboard } from "@/src/lib/adminTypes";
import { toDayString } from "@/src/lib/appointmentDate";
import { cn } from "@/src/lib/utils";

const format = (day: string, weekday: "short" | "long") =>
  new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", weekday });

/** One bar a day. Sunday only shows when the clinic was open. */
export default function WeekChart({ week }: { week: Dashboard["week"] }) {
  const today = toDayString(new Date());
  const days = week.filter(
    ({ seen }, index) => index < 6 || seen > 0 || week[6].day === today,
  );
  const most = Math.max(1, ...days.map(({ seen }) => seen));

  return (
    <ul className="week-chart flex h-50 flex-auto items-stretch gap-2">
      {days.map(({ day, seen }) => (
        <li
          key={day}
          aria-label={`${format(day, "long")}, ${seen}`}
          className="flex min-w-0 flex-1 flex-col items-center"
        >
          <div className="flex w-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-sm font-semibold tabular-nums">{day > today ? "" : seen}</span>
            <span
              style={{ height: `${(seen / most) * 80}%` }}
              className={cn(
                "week-bar w-4/5 max-w-13 rounded-t-xl",
                day === today ? "bg-accent" : "bg-seafoam",
              )}
            />
          </div>
          <span className={cn("mt-3 text-xs text-mute sm:text-sm", day === today && "font-semibold text-accent")}>
            {format(day, "short")}
          </span>
        </li>
      ))}
    </ul>
  );
}
