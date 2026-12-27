"use client";

import { Monitor } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import QueueBoard from "@/src/components/admin/QueueBoard";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetAllDoctorsQuery } from "@/src/redux/features/doctors/doctorsApi";
import { useAppSelector } from "@/src/redux/hooks";

export default function QueuePage() {
  const user = useAppSelector(selectCurrentUser);
  const { data: doctors, isError, refetch } = useGetAllDoctorsQuery();
  const [chosenId, setChosenId] = useState("");
  const isDoctor = user?.role === "doctor";
  const doctorId = isDoctor ? user.doctorId : chosenId || doctors?.[0]?._id;

  return (
    <>
      <PageHeader title="Live queue">
        <Link href="/waiting-room" target="_blank" className="site-button site-button-sm bg-white">
          <Monitor size={18} aria-hidden="true" /> Waiting room screen
        </Link>
        {!isDoctor && !!doctors?.length && (
          <label className="flex items-center gap-3">
            Doctor
            <select
              value={doctorId ?? ""}
              onChange={(event) => setChosenId(event.target.value)}
              className="field w-auto"
            >
              {doctors.map(({ _id, name }) => (
                <option key={_id} value={_id}>{name}</option>
              ))}
            </select>
          </label>
        )}
      </PageHeader>
      {doctorId ? (
        <QueueBoard key={doctorId} doctorId={doctorId} />
      ) : (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={
            isDoctor
              ? "Your login is not linked to a doctor. Ask an admin to check it."
              : doctors && "Add a doctor first to use the queue."
          }
        />
      )}
    </>
  );
}
