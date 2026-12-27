import { useMemo } from "react";
import type { CareLists } from "@/src/components/care/PrescriptionForm";
import {
  useGetAllergyWarningsQuery,
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
} from "@/src/redux/features/catalog/catalogApi";
import {
  useGetDoseSetsQuery,
  useGetUsualDosesQuery,
} from "@/src/redux/features/prescriptions/prescriptionsApi";

// Shows the list at once, and asks in the background whether it has changed
const CHECK_AGAIN = { refetchOnMountOrArgChange: 60 };

/** Everything a doctor can choose from, checked against a patient's allergies. */
export const useCareLists = (patientId?: string) => {
  const queries = [
    useGetMedicinesQuery(undefined, CHECK_AGAIN),
    useGetMedicalTestsQuery(undefined, CHECK_AGAIN),
    useGetDoseSetsQuery(),
    useGetUsualDosesQuery(),
    useGetAllergyWarningsQuery(patientId ?? "", { skip: !patientId, refetchOnMountOrArgChange: true }),
  ] as const;
  const [{ data: list }, { data: tests }, { data: sets }, { data: usual }, { currentData: warnings }] = queries;

  const medicines = useMemo(
    () =>
      warnings &&
      list?.map((medicine) => {
        const allergy = warnings[medicine.generic];
        return allergy ? { ...medicine, allergy } : medicine;
      }),
    [list, warnings],
  );

  return {
    lists:
      medicines && tests && sets && usual
        ? ({ medicines, tests, sets, usual } satisfies CareLists)
        : undefined,
    isError: queries.some(({ isError }) => isError),
    refetch: () => {
      for (const query of queries) if (query.isError) query.refetch();
    },
  };
};
