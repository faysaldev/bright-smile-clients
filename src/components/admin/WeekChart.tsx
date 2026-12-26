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
    <ul className="flex min-h-50 flex-1 items-stretch gap-2">
      {days.map(({ day, seen }) => (
        <li
          key={day}
          aria-label={`${format(day, "long")}, ${seen}`}
          className="flex flex-1 flex-col items-center"
        >
          <div className="flex w-full flex-1 flex-col items-center justify-end gap-2">
            <span className="text-sm font-semibold tabular-nums">{day > today ? "" : seen}</span>
            <span
              style={{ height: `${(seen / most) * 80}%` }}
              className={cn(
                "min-h-0.5 w-full rounded-t-md",
                day === today ? "bg-accent" : "bg-[#9ccbea]",
              )}
            />
          </div>
          <span className={cn("mt-2 text-sm", day === today && "font-semibold")}>
            {format(day, "short")}
          </span>
        </li>
      ))}
    </ul>
  );
}
