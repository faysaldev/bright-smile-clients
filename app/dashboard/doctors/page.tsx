"use client";

import { UserRoundPlus, CalendarDays, UserRound } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import DoctorForm from "@/src/components/admin/DoctorForm";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import ScheduleForm from "@/src/components/admin/ScheduleForm";
import { useGetDoctorPageQuery } from "@/src/redux/features/doctors/doctorsApi";
import { formatWorkingDays } from "@/src/lib/doctorSchedule";
import type { PublicDoctor } from "@/src/lib/publicData";

export default function DoctorsPage() {
  const { page, openPage } = usePageNumber();
  const { data, currentData, isError, refetch } = useGetDoctorPageQuery(page);
  const doctors = data?.items;
  const [editing, setEditing] = useState<PublicDoctor | "new" | null>(null);
  const [planning, setPlanning] = useState<PublicDoctor | null>(null);

  return (
    <>
      <PageHeader title="Doctors">
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="site-button site-button-sm bg-accent text-white"
        >
          <UserRoundPlus size={18} aria-hidden="true" /> Add doctor
        </button>
      </PageHeader>
      {!doctors?.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={doctors && "Add your first doctor. Patients choose a doctor when they book."}
        />
      ) : (
        <ul aria-busy={!currentData} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {doctors.map((doctor) => (
            <li key={doctor._id} className="admin-panel group flex flex-col overflow-hidden">
              <div className="relative grid h-70 place-items-center overflow-hidden bg-pale">
                {doctor.image ? (
                  <Image
                    src={doctor.image}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 30vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-700 ease-out-quint motion-safe:group-hover:scale-105"
                  />
                ) : (
                  <UserRound aria-hidden="true" size={72} className="text-accent" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="text-xl font-semibold tracking-tight">{doctor.name}</h2>
                <p className="mt-1 text-mute">{doctor.role}</p>
                <p className="text-mute">{doctor.specialty}</p>
                {doctor.schedule && (
                  <p className="mt-3 text-[15px]">
                    Works {formatWorkingDays(doctor.schedule.workingDays)}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <button
                    type="button"
                    aria-label={`Edit ${doctor.name}`}
                    onClick={() => setEditing(doctor)}
                    className="site-button site-button-sm bg-pale"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Schedule of ${doctor.name}`}
                    onClick={() => setPlanning(doctor)}
                    className="site-button site-button-sm bg-foreground text-white"
                  >
                    <CalendarDays size={16} aria-hidden="true" /> Schedule
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager list={data} label="doctors" onOpen={openPage} />
      {editing && (
        <Drawer
          title={editing === "new" ? "Add a doctor" : "Edit doctor"}
          onClose={() => setEditing(null)}
        >
          <DoctorForm
            doctor={editing === "new" ? undefined : editing}
            onClose={() => setEditing(null)}
          />
        </Drawer>
      )}
      {planning && (
        <Drawer title={planning.name} onClose={() => setPlanning(null)}>
          <ScheduleForm
            doctorId={planning._id}
            schedule={planning.schedule}
            onSaved={() => setPlanning(null)}
          />
        </Drawer>
      )}
    </>
  );
}
