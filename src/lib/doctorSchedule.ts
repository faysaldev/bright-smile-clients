import { toDayString } from "@/src/lib/appointmentDate";

export interface DoctorSchedule {
  workingDays: number[]; // 0 = Sunday ... 6 = Saturday
  startTime: string;
  endTime: string;
  slotMinutes: number;
  holidays: string[];
}

export interface Doctor {
  _id: string;
  name: string;
  schedule?: DoctorSchedule;
}

/** Days that cannot be picked in a booking calendar. */
export const isDayUnavailable = (
  date: Date,
  schedule: DoctorSchedule | undefined,
) => {
  const day = toDayString(date);
  if (day < toDayString(new Date())) return true;
  if (!schedule) return date.getDay() === 0;
  return (
    !schedule.workingDays.includes(date.getDay()) ||
    schedule.holidays.includes(day)
  );
};
