import type { CareLists } from "@/src/components/care/PrescriptionForm";
import {
  useGetMedicalTestsQuery,
  useGetMedicinesQuery,
} from "@/src/redux/features/catalog/catalogApi";
import {
  useGetDoseSetsQuery,
  useGetUsualDosesQuery,
} from "@/src/redux/features/prescriptions/prescriptionsApi";

/** Everything a doctor can choose from, checked against a patient's allergies. */
export const useCareLists = (patientId?: string) => {
  const queries = [
    useGetMedicinesQuery({ patientId }, { skip: !patientId }),
    useGetMedicalTestsQuery(),
    useGetDoseSetsQuery(),
    useGetUsualDosesQuery(),
  ] as const;
  const [medicines, tests, sets, usual] = queries;

  return {
    lists:
      medicines.data && tests.data && sets.data && usual.data
        ? ({
            medicines: medicines.data,
            tests: tests.data,
            sets: sets.data,
            usual: usual.data,
          } satisfies CareLists)
        : undefined,
    isError: queries.some(({ isError }) => isError),
    refetch: () => {
      for (const query of queries) if (query.isError) query.refetch();
    },
  };
};
