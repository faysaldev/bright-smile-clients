"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useUpdateScheduleMutation } from "@/src/redux/features/doctors/doctorsApi";
import { formatAppointmentDayShort, toDayString } from "@/src/lib/appointmentDate";
import type { DoctorSchedule } from "@/src/lib/doctorSchedule";
import { getErrorMessage } from "@/src/lib/errorMessage";
import { cn } from "@/src/lib/utils";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SLOT_LENGTHS = [10, 15, 20, 30, 45, 60];

const labelClass = "block text-sm font-bold text-slate-700 mb-2";
const inputClass = "h-11 rounded-xl border-slate-200 bg-white";

export default function ScheduleForm({
  doctorId,
  schedule: saved,
  onSaved,
}: {
  doctorId: string;
  schedule: DoctorSchedule;
  onSaved?: () => void;
}) {
  const [schedule, setSchedule] = useState(saved);
  const [holiday, setHoliday] = useState("");
  const [updateSchedule, { isLoading }] = useUpdateScheduleMutation();

  const change = (changes: Partial<DoctorSchedule>) =>
    setSchedule((current) => ({ ...current, ...changes }));

  const toggleDay = (day: number) =>
    change({
      workingDays: schedule.workingDays.includes(day)
        ? schedule.workingDays.filter((other) => other !== day)
        : [...schedule.workingDays, day].sort(),
    });

  const addHoliday = () => {
    if (!holiday) return;
    change({ holidays: [...new Set([...schedule.holidays, holiday])].sort() });
    setHoliday("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSchedule({ doctorId, schedule }).unwrap();
      toast.success("Schedule saved");
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to save the schedule"));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
      <fieldset>
        <legend className={labelClass}>Working days</legend>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((label, day) => {
            const isOn = schedule.workingDays.includes(day);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={isOn}
                onClick={() => toggleDay(day)}
                className={cn(
                  "w-14 h-11 rounded-xl border text-sm font-semibold transition-colors",
                  isOn
                    ? "bg-primary border-primary text-white"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="startTime" className={labelClass}>
            Starts at
          </label>
          <Input
            id="startTime"
            type="time"
            required
            className={inputClass}
            value={schedule.startTime}
            onChange={(e) => change({ startTime: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="endTime" className={labelClass}>
            Ends at
          </label>
          <Input
            id="endTime"
            type="time"
            required
            className={inputClass}
            value={schedule.endTime}
            onChange={(e) => change({ endTime: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="slotMinutes" className={labelClass}>
            Time per patient
          </label>
          <select
            id="slotMinutes"
            className={`${inputClass} w-full border px-3 text-sm`}
            value={schedule.slotMinutes}
            onChange={(e) => change({ slotMinutes: Number(e.target.value) })}
          >
            {SLOT_LENGTHS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="holiday" className={labelClass}>
          Holidays
        </label>
        <div className="flex gap-2 max-w-sm">
          <Input
            id="holiday"
            type="date"
            min={toDayString(new Date())}
            className={inputClass}
            value={holiday}
            onChange={(e) => setHoliday(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl"
            disabled={!holiday}
            onClick={addHoliday}
          >
            Add holiday
          </Button>
        </div>
        <ul className="flex flex-wrap gap-2 mt-3">
          {schedule.holidays.map((day) => (
            <li
              key={day}
              className="flex items-center gap-1 pl-3 pr-1 py-1 rounded-lg bg-slate-100 text-sm text-slate-700"
            >
              {formatAppointmentDayShort(day)}
              <button
                type="button"
                aria-label={`Remove ${formatAppointmentDayShort(day)}`}
                className="p-1 rounded hover:bg-slate-200"
                onClick={() =>
                  change({
                    holidays: schedule.holidays.filter((other) => other !== day),
                  })
                }
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-sm text-slate-500">
        Changes apply to new bookings. Existing bookings keep their time, so
        please contact patients already booked on a new holiday.
      </p>

      <Button type="submit" disabled={isLoading} className="h-11 px-8 rounded-xl">
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        Save schedule
      </Button>
    </form>
  );
}
