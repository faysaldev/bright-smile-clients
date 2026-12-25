// Appointment days travel as "YYYY-MM-DD" and are stored as midnight UTC.
// Always format them in UTC, or they shift a day in some time zones.

/** The day the user clicked in the calendar, as "YYYY-MM-DD". */
export const toDayString = (date: Date) => {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

/** "YYYY-MM-DD" as a local date, for highlighting the day in the calendar. */
export const toCalendarDate = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};

export const formatAppointmentDay = (day: string | Date) =>
  new Date(day).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const formatAppointmentDayShort = (day: string | Date) =>
  new Date(day).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
