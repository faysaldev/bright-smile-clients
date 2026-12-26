import { useState } from "react";
import { useCheckAvailabilityQuery } from "@/src/redux/features/appointments/appointmentsApi";
import { toDayString } from "@/src/lib/appointmentDate";
import { type Doctor, isDayUnavailable } from "@/src/lib/doctorSchedule";

const DAYS_TO_SEARCH = 21;

const nextWorkingDay = (doctor: Doctor | undefined, from: number) => {
  for (let offset = from; offset < DAYS_TO_SEARCH; offset++) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    if (!isDayUnavailable(date, doctor?.schedule)) {
      return { offset, day: toDayString(date) };
    }
  }
  return null;
};

/** The first day this doctor has a free time, and the free times that day. */
export const useOpenings = (doctor: Doctor | undefined) => {
  const [search, setSearch] = useState({ doctorId: doctor?._id, from: 0 });
  // Start again from today when another doctor is chosen
  const from = search.doctorId === doctor?._id ? search.from : 0;
  const next = nextWorkingDay(doctor, from);

  const { currentData, isError } = useCheckAvailabilityQuery(
    { doctorId: doctor?._id, date: next?.day },
    { skip: !doctor || !next },
  );
  const slots: string[] | undefined = currentData?.availableSlots;

  if (doctor && next && slots?.length === 0 && from !== next.offset + 1) {
    setSearch({ doctorId: doctor._id, from: next.offset + 1 });
  }

  return {
    day: slots?.length ? next!.day : null,
    slots: slots ?? [],
    isSearching: !!doctor && !!next && !isError && !slots?.length,
  };
};
