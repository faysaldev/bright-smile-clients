import { toDayString } from "@/src/lib/appointmentDate";

export interface DoctorSchedule {
  workingDays: number[]; // 0 = Sunday ... 6 = Saturday
  startTime: string;
  endTime: string;
  slotMinutes: number;
  holidays: string[];
  /** Weekdays with their own start and end time. */
  hours?: DayHours[];
}

export interface DayHours {
  day: number;
  startTime: string;
  endTime: string;
}

export const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Weekday numbers with Monday first. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];

/** "Monday to Saturday", or "Monday, Wednesday and Friday". */
export const formatWorkingDays = (workingDays: number[]) => {
  const days = WEEK.filter((day) => workingDays.includes(day));
  const names = days.map((day) => WEEKDAYS[day]);
  const first = WEEK.indexOf(days[0]);
  const isRow = days.every((day, index) => WEEK[first + index] === day);
  if (names.length > 2 && isRow) return `${names[0]} to ${names.at(-1)}`;
  return new Intl.ListFormat("en-US").format(names).replace(", and", " and");
};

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
