"use client";

import { History, NotebookTabs } from "lucide-react";
import { use, useState } from "react";
import Link from "next/link";
import Drawer from "@/src/components/admin/Drawer";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import AllergyChip from "@/src/components/care/AllergyChip";
import HealthForm from "@/src/components/care/HealthForm";
import TestFiles from "@/src/components/care/TestFiles";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetPatientQuery } from "@/src/redux/features/patients/patientsApi";
import { useAppSelector } from "@/src/redux/hooks";
import { formatAppointmentDayShort } from "@/src/lib/appointmentDate";
import type { Visit } from "@/src/lib/careTypes";
import { capitalize, formatAge } from "@/src/lib/doses";

export default function PatientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isDoctor = useAppSelector(selectCurrentUser)?.role === "doctor";
  const { data: patient, isError, refetch } = useGetPatientQuery(id, { refetchOnMountOrArgChange: true });
  const [isEditing, setIsEditing] = useState(false);
  if (!patient) return <ListState isError={isError} onRetry={refetch} />;

  const { visits, allergies, allergiesChecked, conditions, dailyMedicines, isPregnant } = patient;
  const toWrite = visits.find(({ canWrite }) => canWrite);
  // Before anyone has asked, empty notes mean "unknown", not "none"
  const orNone = (text: string) => text || (allergiesChecked ? "None" : "Not asked yet");

  return (
    <>
      <PageHeader title={patient.name} subtitle={[formatAge(patient.dateOfBirth), patient.phone].filter(Boolean).join(", ")}>
        <AllergyChip {...patient} />
        {toWrite && (
          <Link href={`/admin-access/prescriptions/new/${toWrite._id}`} className="site-button site-button-sm bg-accent text-white">
            Write prescription
          </Link>
        )}
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="admin-panel p-[clamp(1.25rem,2.5vw,1.75rem)] max-xl:order-2">
          <h2 className="admin-heading mb-4 flex items-center gap-2"><History size={21} aria-hidden="true" className="text-accent" /> Visits</h2>
          {visits.length === 0 ? (
            <p className="text-mute">No visits yet.</p>
          ) : (
            <ol>{visits.map((visit) => <VisitRow key={visit._id} visit={visit} />)}</ol>
          )}
        </section>
        <div className="flex min-w-0 flex-col gap-5">
          <section className="admin-panel p-[clamp(1.25rem,2.5vw,1.75rem)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="admin-heading flex items-center gap-2"><NotebookTabs size={21} aria-hidden="true" className="text-accent" /> Health notes</h2>
              {isDoctor && <button type="button" onClick={() => setIsEditing(true)} className="site-button site-button-sm bg-pale">Edit</button>}
            </div>
            <dl className="mt-3 grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-3 text-[15px] wrap-break-word *:[dt]:text-mute">
              <dt>Allergies</dt>
              <dd className={allergies.length ? "font-semibold text-wine" : undefined}>{orNone(allergies.map(capitalize).join(", "))}</dd>
              <dt>Conditions</dt>
              <dd className="whitespace-pre-line">{orNone(conditions)}</dd>
              <dt>Takes daily</dt>
              <dd className="whitespace-pre-line">{orNone(dailyMedicines)}</dd>
              <dt>Pregnant</dt>
              <dd>{isPregnant ? "Yes" : allergiesChecked ? "No" : "Not asked yet"}</dd>
            </dl>
          </section>
          <TestFiles patient={patient} />
        </div>
      </div>
      {isEditing && (
        <Drawer title="Health notes" onClose={() => setIsEditing(false)}>
          <HealthForm patient={patient} onClose={() => setIsEditing(false)} />
        </Drawer>
      )}
    </>
  );
}

function VisitRow({ visit: { date, service, doctorName, prescription } }: { visit: Visit }) {
  return (
    <li className="flex flex-wrap gap-x-6 gap-y-1 border-t py-4.5">
      <p className="w-28 shrink-0 text-mute">{formatAppointmentDayShort(date)}</p>
      <div className="min-w-0 flex-1 basis-60 wrap-break-word">
        <h3 className="text-lg leading-snug font-medium tracking-tight">{service || "Deleted treatment"}</h3>
        <p className="text-sm text-mute">{doctorName || "Deleted doctor"}</p>
        {prescription ? (
          <>
            <p className="mt-2">
              {prescription.problem}. {prescription.medicines.length > 0 && `${prescription.medicines.join(", ")}. `}
              {prescription.tests.length > 0 && `Tests: ${prescription.tests.join(", ")}.`}
            </p>
            <Link href={`/admin-access/prescriptions/${prescription._id}`} className="text-button -ml-2">Open prescription</Link>
          </>
        ) : (
          <p className="mt-2 text-mute">No prescription.</p>
        )}
      </div>
    </li>
  );
}
