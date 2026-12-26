"use client";

import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import ScheduleForm from "@/src/components/admin/ScheduleForm";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetDoctorByIdQuery } from "@/src/redux/features/doctors/doctorsApi";
import { useAppSelector } from "@/src/redux/hooks";

export default function MySchedulePage() {
  const doctorId = useAppSelector(selectCurrentUser)?.doctorId ?? "";
  const { data: doctor, isError, refetch } = useGetDoctorByIdQuery(doctorId, { skip: !doctorId });

  return (
    <>
      <PageHeader title="My schedule" subtitle="The times patients can book with you" />
      {doctor ? (
        <ScheduleForm isWide doctorId={doctor._id} schedule={doctor.schedule} />
      ) : (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            doctorId ? undefined : "Your login is not linked to a doctor. Ask an admin to check it."
          }
        />
      )}
    </>
  );
}
