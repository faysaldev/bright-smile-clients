"use client";

import { useState } from "react";
import Link from "next/link";
import { Monitor } from "lucide-react";
import QueueBoard from "@/src/components/admin/QueueBoard";
import { useAppSelector } from "@/src/redux/hooks";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import type { Doctor } from "@/src/lib/doctorSchedule";

export default function QueuePage() {
  const user = useAppSelector(selectCurrentUser);
  const { data } = useGetAllDoctorsQuery(undefined);
  const doctors = data as Doctor[] | undefined;
  const [selectedId, setSelectedId] = useState("");

  const isDoctor = user?.role === "doctor";
  const doctorId = isDoctor
    ? user.doctorId
    : selectedId || doctors?.[0]?._id;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Live Queue</h1>
          <p className="text-slate-500 text-sm mt-1">
            {doctors?.find((doctor) => doctor._id === doctorId)?.name}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/waiting-room"
            target="_blank"
            className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 flex items-center gap-2 hover:bg-slate-50"
          >
            <Monitor className="w-4 h-4" /> Waiting room screen
          </Link>
          {!isDoctor && (
            <select
              aria-label="Doctor"
              value={doctorId ?? ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium"
            >
              {doctors?.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {doctorId ? (
        <QueueBoard key={doctorId} doctorId={doctorId} />
      ) : (
        doctors && (
          <p className="py-20 text-center text-slate-500">
            Add a doctor first to use the queue.
          </p>
        )
      )}
    </div>
  );
}
