"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import ListState from "@/src/components/admin/ListState";
import CareIcon from "@/src/components/care/CareIcon";
import GivePrescription from "@/src/components/care/GivePrescription";
import PrescriptionPaper from "@/src/components/care/PrescriptionPaper";
import { selectCurrentUser } from "@/src/redux/features/auth/authSlice";
import { useGetPrescriptionQuery } from "@/src/redux/features/prescriptions/prescriptionsApi";
import {
  useCallNextMutation,
  useGetQueueQuery,
} from "@/src/redux/features/queue/queueApi";
import { useAppSelector } from "@/src/redux/hooks";
import type { Prescription } from "@/src/lib/careTypes";
import { getFirstName } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

export default function PrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: prescription, isError, refetch } = useGetPrescriptionQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const isDoctor = useAppSelector(selectCurrentUser)?.role === "doctor";
  if (!prescription) return <ListState isError={isError} onRetry={refetch} />;

  const { patient, patientId, isCurrent, replacedBy, corrects, correctionReason, canCorrect, share } = prescription;
  const firstName = getFirstName(patient.name);
  return (
    <div className="staff-section grid items-start gap-7 xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] print:block">
      <div className="flex min-w-0 flex-col gap-5 print:hidden">
        <span className={`flex size-14 items-center justify-center rounded-full ${isCurrent ? "bg-seafoam" : "bg-amber text-brown"}`}>
          <CareIcon name={isCurrent ? "check" : "warn"} size={28} />
        </span>
        <div>
          <h1 className="admin-title">
            {isCurrent ? `${firstName}’s prescription is ready` : "This copy was replaced"}
          </h1>
          <p className="mt-2 text-mute">
            {isCurrent
              ? share?.isOnQueuePage
                ? `It is signed, and already on the queue page of ${patient.name}.`
                : `It is signed and saved in the record of ${patient.name}.`
              : "A corrected copy took its place. This one stays here for the record."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {replacedBy && (
            <Link href={`/dashboard/prescriptions/${replacedBy}`} className="site-button bg-foreground text-white">Open the corrected copy</Link>
          )}
          <Link href={`/dashboard/patients/${patientId}`} className="site-button bg-white">Patient record</Link>
        </div>
        {share && <GivePrescription prescription={prescription} share={share} />}
        {isDoctor && isCurrent && <NextPatient prescription={prescription} />}
        {canCorrect && (
          <p>
            Something wrong? A signed prescription cannot be edited.{" "}
            <Link href={`/dashboard/prescriptions/${id}/correct`} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Make a corrected copy</Link>
          </p>
        )}
        {corrects && (
          <p>
            This is a corrected copy. {correctionReason.replace(/[.\s]*$/, ".")}{" "}
            <Link href={`/dashboard/prescriptions/${corrects}`} className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">See what it said before</Link>
          </p>
        )}
      </div>
      <PrescriptionPaper prescription={prescription} shareUrl={share?.url} isCorrected={!!corrects} />
    </div>
  );
}

/** Lets the doctor go on with the queue, while this patient is still the current one. */
function NextPatient({ prescription: { doctorId, appointmentId } }: { prescription: Prescription }) {
  const router = useRouter();
  const { data: queue } = useGetQueueQuery(doctorId, {
    pollingInterval: 10000,
    refetchOnMountOrArgChange: true,
  });
  const [callNext, { isLoading }] = useCallNextMutation();
  if (!queue || queue.currentId !== appointmentId) return null;
  const next = queue.patients.find(({ queueStatus }) => queueStatus === "checked_in");

  if (!next) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-foam p-5">
        <p>Nobody else is waiting.</p>
        <Link href="/dashboard/queue" className="site-button site-button-sm bg-white">Live queue</Link>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-foam p-5">
      <p>
        <span className="block text-sm text-mute">Next patient</span>
        <span className="text-lg font-medium tracking-tight">Number {next.serial}, {next.patientInfo.name}</span>
      </p>
      <button
        type="button"
        disabled={isLoading}
        onClick={async () => {
          try {
            await callNext({ doctorId, currentId: appointmentId }).unwrap();
            router.push("/dashboard/queue");
          } catch (error) {
            toast.error(getErrorMessage(error, "That did not work. Check your connection and try again."));
          }
        }}
        className="site-button bg-accent text-white"
      >
        Call number {next.serial}
      </button>
    </div>
  );
}
