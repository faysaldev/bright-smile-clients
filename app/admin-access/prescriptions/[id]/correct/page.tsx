"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ListState from "@/src/components/admin/ListState";
import PageHeader from "@/src/components/admin/PageHeader";
import PrescriptionForm from "@/src/components/care/PrescriptionForm";
import { useCareLists } from "@/src/hooks/useCareLists";
import { useGetPatientQuery } from "@/src/redux/features/patients/patientsApi";
import {
  useCorrectPrescriptionMutation,
  useGetPrescriptionQuery,
} from "@/src/redux/features/prescriptions/prescriptionsApi";

export default function CorrectPrescriptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const original = useGetPrescriptionQuery(id, { refetchOnMountOrArgChange: true });
  const patient = useGetPatientQuery(original.data?.patientId ?? "", { skip: !original.data });
  const { lists, isError, refetch } = useCareLists(original.data?.patientId);
  const [correctPrescription, { isLoading, isSuccess }] = useCorrectPrescriptionMutation();

  if (!original.data || !patient.data || !lists) {
    return (
      <ListState
        isError={original.isError || patient.isError || isError}
        onRetry={() => {
          if (original.isError) original.refetch();
          if (patient.isError) patient.refetch();
          refetch();
        }}
      />
    );
  }

  const { teeth, problem, medicines, tests, advice, nextVisit, canCorrect } = original.data;
  if (!canCorrect && !isLoading && !isSuccess) {
    return (
      <>
        <PageHeader title="Corrected copy" />
        <p className="admin-panel p-6">
          This prescription can no longer be corrected here.{" "}
          <Link href={`/admin-access/prescriptions/${original.data.replacedBy ?? id}`} className="font-semibold text-accent underline underline-offset-4">Open the current one</Link>
        </p>
      </>
    );
  }
  return (
    <PrescriptionForm
      draftKey={`correct-${id}`}
      isCorrection
      title={`Corrected copy for ${patient.data.name}`}
      subtitle="The signed one stays in the record, marked as replaced"
      patient={patient.data}
      initial={{
        teeth,
        problem,
        medicines,
        testIds: tests.map(({ testId }) => testId),
        advice,
        nextVisit,
        reason: "",
      }}
      lists={{
        ...lists,
        // A test may have been hidden since it was signed
        tests: [
          ...lists.tests,
          ...tests
            .filter(({ testId }) => !lists.tests.some(({ _id }) => _id === testId))
            .map(({ testId, name, place, preparation }) => ({
              _id: testId,
              name,
              kind: place === "Outside lab" ? ("Lab" as const) : ("Imaging" as const),
              place: place as "Outside lab" | "At the clinic",
              preparation,
              isActive: false,
            })),
        ],
      }}
      onSign={async (input, reason) => {
        const { _id } = await correctPrescription({ ...input, id, reason }).unwrap();
        router.replace(`/admin-access/prescriptions/${_id}`);
      }}
    />
  );
}
