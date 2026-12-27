"use client";

import { AdminSearch } from "@/src/components/admin/Filters";
import PersonCell from "@/src/components/admin/PersonCell";
import { useState } from "react";
import Link from "next/link";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import Pager from "@/src/components/admin/Pager";
import AllergyChip from "@/src/components/care/AllergyChip";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetPatientsQuery } from "@/src/redux/features/patients/patientsApi";
import { useAppSelector } from "@/src/redux/hooks";
import { useDelayed } from "@/src/hooks/useDelayed";
import { usePageNumber } from "@/src/hooks/usePageNumber";
import { formatAppointmentDayShort } from "@/src/lib/appointmentDate";
import { formatAge } from "@/src/lib/doses";

export default function PatientsPage() {
  const isAdmin = useAppSelector(selectCurrentUser)?.role === "admin";
  const [search, setSearch] = useState("");
  const text = useDelayed(search.trim());
  const { page, openPage, startAgain } = usePageNumber();
  const { data: list, currentData, isError, refetch } = useGetPatientsQuery(
    { page, ...(text && { search: text }) },
    { refetchOnMountOrArgChange: true },
  );

  return (
    <>
      <PageHeader title="Patients" subtitle={isAdmin ? "Everyone with a booking at the clinic" : "Everyone with a booking with you"}>
        <AdminSearch label="Search by name or phone" value={search} onChange={(value) => {
          setSearch(value);
          startAgain();
        }} />
      </PageHeader>
      {!list?.items.length ? (
        <ListState
          isError={isError}
          onRetry={refetch}
          empty={list && (text ? "No patient matches this search." : "Patients appear here after their first booking.")}
        />
      ) : (
        <div aria-busy={!currentData} className="admin-panel overflow-hidden">
          <table className="admin-table">
            <caption className="sr-only">Patients</caption>
            <thead>
              <tr>
                <th scope="col">Patient</th>
                <th scope="col" className="w-24">Age</th>
                <th scope="col">Allergies</th>
                <th scope="col" className="w-36">Last visit</th>
                <th scope="col" className="w-36"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((patient) => (
                <tr key={patient._id}>
                  <td>
                    <PersonCell name={patient.name}>
                      <strong className="block font-semibold">{patient.name}</strong>
                      <span className="text-sm text-mute">{patient.phone}</span>
                    </PersonCell>
                  </td>
                  <td>{formatAge(patient.dateOfBirth) || <span className="text-mute">No age</span>}</td>
                  <td><AllergyChip {...patient} /></td>
                  <td>{patient.lastVisit ? formatAppointmentDayShort(patient.lastVisit) : <span className="text-mute">No visit yet</span>}</td>
                  <td>
                    <Link href={`/dashboard/patients/${patient._id}`} aria-label={`Open the record of ${patient.name}`} className="site-button site-button-sm bg-pale">
                      Open record
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager list={list} label="patients" onOpen={openPage} />
    </>
  );
}
