"use client";

import { CalendarOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import FormError from "@/src/components/admin/FormError";
import { useUpdateScheduleMutation } from "@/src/redux/features/doctors/doctorsApi";
import { formatAppointmentDayShort, toDayString } from "@/src/lib/appointmentDate";
import { type DoctorSchedule, WEEK, WEEKDAYS } from "@/src/lib/doctorSchedule";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { cn } from "@/src/lib/utils";

const VISIT_LENGTHS = [10, 15, 20, 30, 45, 60];

// What the API uses for a doctor who never saved a schedule
const DEFAULT_SCHEDULE: DoctorSchedule = {
  workingDays: [1, 2, 3, 4, 5, 6],
  startTime: "09:00",
  endTime: "18:00",
  slotMinutes: 30,
  holidays: [],
};

// Every half hour from 6 AM to 11 PM, as "HH:mm"
const TIMES = Array.from({ length: 35 }, (_, index) => {
  const minutes = 6 * 60 + index * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

const formatClock = (time: string) =>
  new Date(`2000-01-01T${time}`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

interface Day {
  day: number;
  isOn: boolean;
  startTime: string;
  endTime: string;
}

const toDays = ({ workingDays, hours, startTime, endTime }: DoctorSchedule): Day[] =>
  WEEK.map((day) => ({
    startTime,
    endTime,
    ...hours?.find((own) => own.day === day),
    day,
    isOn: workingDays.includes(day),
  }));

function TimeSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (time: string) => void;
}) {
  const times = TIMES.includes(value) ? TIMES : [...TIMES, value].sort();
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="field min-h-11 w-auto px-1.5 py-2 sm:px-2.5"
    >
      {times.map((time) => (
        <option key={time} value={time}>{formatClock(time)}</option>
      ))}
    </select>
  );
}

export default function ScheduleForm({
  doctorId,
  schedule = DEFAULT_SCHEDULE,
  isWide = false,
  onSaved,
}: {
  doctorId: string;
  schedule?: DoctorSchedule;
  /** Side by side on a page, or stacked in a drawer */
  isWide?: boolean;
  onSaved?: () => void;
}) {
  const [days, setDays] = useState(() => toDays(schedule));
  const [holidays, setHolidays] = useState(schedule.holidays);
  const [slotMinutes, setSlotMinutes] = useState(schedule.slotMinutes);
  const [newHoliday, setNewHoliday] = useState("");
  const [error, setError] = useState("");
  const [updateSchedule, { isLoading }] = useUpdateScheduleMutation();

  const today = toDayString(new Date());
  const change = (day: number, changes: Partial<Day>) =>
    setDays(days.map((item) => (item.day === day ? { ...item, ...changes } : item)));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const working = days.filter(({ isOn }) => isOn);
    const tooShort = working.find(
      ({ startTime, endTime }) =>
        toMinutes(startTime) + slotMinutes > toMinutes(endTime),
    );
    if (!working.length) {
      setError("Choose at least one working day.");
      return;
    }
    if (tooShort) {
      setError(`${WEEKDAYS[tooShort.day]} must end later than it starts, with time for one patient.`);
      return;
    }

    const [{ startTime, endTime }] = working;
    setError("");
    try {
      await updateSchedule({
        doctorId,
        schedule: {
          workingDays: working.map(({ day }) => day).sort(),
          startTime,
          endTime,
          slotMinutes,
          holidays,
          // Only the days that differ from the general times
          hours: working
            .filter((day) => day.startTime !== startTime || day.endTime !== endTime)
            .map(({ day, startTime, endTime }) => ({ day, startTime, endTime })),
        },
      }).unwrap();
      toast.success("The schedule is saved");
      onSaved?.();
    } catch (failure) {
      setError(getErrorMessage(failure, "The schedule was not saved. Please try again."));
    }
  };

  const panel = isWide && "admin-panel p-6";

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("grid items-start gap-5", isWide && "xl:grid-cols-[minmax(0,1fr)_24rem]")}
    >
      <fieldset className={cn(panel, isWide && "px-4 py-2 sm:px-6")}>
        <legend className="sr-only">Working days</legend>
        {days.map(({ day, isOn, startTime, endTime }) => (
          <div
            key={day}
            className="flex min-h-18 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-line py-3 not-first-of-type:border-t"
          >
            <label className="flex min-h-11 min-w-32 items-center gap-3 font-semibold">
              <input
                type="checkbox"
                checked={isOn}
                onChange={(event) => change(day, { isOn: event.target.checked })}
                className="admin-check"
              />
              {WEEKDAYS[day]}
            </label>
            {isOn ? (
              <span className="flex max-w-full items-center gap-1 whitespace-nowrap sm:gap-2">
                <TimeSelect
                  label={`${WEEKDAYS[day]} starts at`}
                  value={startTime}
                  onChange={(time) => change(day, { startTime: time })}
                />
                to
                <TimeSelect
                  label={`${WEEKDAYS[day]} ends at`}
                  value={endTime}
                  onChange={(time) => change(day, { endTime: time })}
                />
              </span>
            ) : (
              <span className="chip bg-sand text-mute">Day off</span>
            )}
          </div>
        ))}
      </fieldset>
      <div className="flex flex-col gap-5">
        <section className={cn(panel, "flex flex-col gap-4")}>
          <h2 className="admin-heading flex items-center gap-2"><CalendarOff aria-hidden="true" size={21} className="text-accent" /> Days away</h2>
          {holidays.length > 0 && (
            <ul>
              {holidays.map((day) => (
                <li key={day} className="flex items-center justify-between gap-3 py-1">
                  <span className={cn(day < today && "text-mute")}>{formatAppointmentDayShort(day)}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${formatAppointmentDayShort(day)}`}
                    onClick={() => setHolidays(holidays.filter((other) => other !== day))}
                    className="site-button site-button-sm bg-pale"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="field-label">
            Add a day
            <input
              type="date"
              min={today}
              value={newHoliday}
              onChange={(event) => setNewHoliday(event.target.value)}
              className="field"
            />
          </label>
          <button
            type="button"
            disabled={!newHoliday}
            onClick={() => {
              setHolidays([...new Set([...holidays, newHoliday])].sort());
              setNewHoliday("");
            }}
            className="site-button site-button-sm bg-pale"
          >
            Add day off
          </button>
        </section>
        <section className={cn(panel, "flex flex-col gap-4")}>
          <label className="field-label">
            Time for each patient
            <select
              value={slotMinutes}
              onChange={(event) => setSlotMinutes(Number(event.target.value))}
              className="field"
            >
              {VISIT_LENGTHS.map((minutes) => (
                <option key={minutes} value={minutes}>{minutes} minutes</option>
              ))}
            </select>
          </label>
          <p className="text-sm text-mute">
            Patients cannot book times outside these hours. Bookings already made stay as they are.
          </p>
        </section>
        <FormError message={error} />
        <button type="submit" disabled={isLoading} className="site-button bg-accent text-white">
          {isLoading ? "Saving" : "Save schedule"}
        </button>
      </div>
    </form>
  );
}
