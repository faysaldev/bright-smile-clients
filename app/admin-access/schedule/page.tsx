"use client";

import { Loader2 } from "lucide-react";
import ScheduleForm from "@/src/components/admin/ScheduleForm";
import { useAppSelector } from "@/src/redux/hooks";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetDoctorByIdQuery } from "@/src/redux/features/doctors/doctorsApi";

export default function MySchedulePage() {
  const doctorId = useAppSelector(selectCurrentUser)?.doctorId;
  const { data: doctor, isError } = useGetDoctorByIdQuery(doctorId, {
    skip: !doctorId,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Schedule</h1>
        <p className="text-slate-500 text-sm mt-1">
          The times patients can book with you.
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8 max-w-3xl">
        {doctor ? (
          <ScheduleForm doctorId={doctor._id} schedule={doctor.schedule} />
        ) : isError || !doctorId ? (
          <p className="text-slate-500">
            Your schedule could not be loaded. Please ask the admin to check
            your account.
          </p>
        ) : (
          <Loader2 className="w-8 h-8 animate-spin text-primary/30" />
        )}
      </div>
    </div>
  );
}
