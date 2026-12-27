"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import PrescriptionForm, {
  addSet,
  EMPTY_DRAFT,
} from "@/src/components/care/PrescriptionForm";
import { useCareLists } from "@/src/hooks/useCareLists";
import {
  useGetPrescriptionStartQuery,
  useSignPrescriptionMutation,
} from "@/src/redux/features/prescriptions/prescriptionsApi";
import { formatAge } from "@/src/lib/doses";
import { getErrorMessage } from "@/src/lib/errorMessage";

export default function NewPrescriptionPage({
  params,
  searchParams,
}: {
  params: Promise<{ appointmentId: string }>;
  searchParams: Promise<{ set?: string }>;
}) {
  const { appointmentId } = use(params);
  const { set: setId } = use(searchParams);
  const router = useRouter();
  const { data: start, error, refetch } = useGetPrescriptionStartQuery(appointmentId, {
    refetchOnMountOrArgChange: true,
  });
  const { lists, isError, refetch: refetchLists } = useCareLists(start?.patient._id);
  const [signPrescription] = useSignPrescriptionMutation();
  // Signing refreshes this page's data, which must not show the note below
  const [isLeaving, setIsLeaving] = useState(false);

  if (error && "status" in error && typeof error.status === "number" && error.status < 500) {
    return (
      <>
        <PageHeader title="Write a prescription" />
        <p className="admin-panel p-6">
          {getErrorMessage(error, "This visit does not exist")}.{" "}
          <Link href="/admin-access/queue" className="font-semibold text-accent underline underline-offset-4">Back to the live queue</Link>
        </p>
      </>
    );
  }
  if (!start || !lists) {
    return (
      <ListState
        isError={!!error || isError}
        onRetry={() => {
          if (error) refetch();
          refetchLists();
        }}
      />
    );
  }
  if (start.prescriptionId && !isLeaving) {
    return (
      <>
        <PageHeader title={`Prescription for ${start.patient.name}`} />
        <p className="admin-panel p-6">
          This visit already has a signed prescription.{" "}
          <Link href={`/admin-access/prescriptions/${start.prescriptionId}`} className="font-semibold text-accent underline underline-offset-4">Open it</Link>
        </p>
      </>
    );
  }

  const { patient, serial, service } = start;
  const set = lists.sets.find(({ _id }) => _id === setId);
  return (
    <PrescriptionForm
      draftKey={appointmentId}
      title={`Prescription for ${patient.name}`}
      subtitle={[formatAge(patient.dateOfBirth), serial && `Number ${serial}`, service].filter(Boolean).join(", ")}
      patient={patient}
      initial={set ? addSet(EMPTY_DRAFT, set, lists.medicines).draft : EMPTY_DRAFT}
      lists={lists}
      onSign={async (input) => {
        setIsLeaving(true);
        try {
          const { _id } = await signPrescription({ ...input, appointmentId }).unwrap();
          router.replace(`/admin-access/prescriptions/${_id}`);
        } catch (failure) {
          setIsLeaving(false);
          throw failure;
        }
      }}
    />
  );
}
