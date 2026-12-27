import { baseApi } from "@/src/redux/baseApi/baseApi";
import type {
  MedicalTest,
  MedicalTestInput,
  Medicine,
  MedicineInput,
} from "@/src/lib/careTypes";
import type { ListType } from "@/src/lib/importList";

const PATHS: Record<ListType, string> = {
  medicines: "/medicines",
  tests: "/medical-tests",
};
const TAGS = { medicines: "Medicine", tests: "MedicalTest" } as const;

export interface ImportResult {
  added: number;
  updated: number;
  kept: number;
}

const getData = <T,>(response: { data: T }) => response.data;

const catalogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** With a patient, each medicine says which allergy speaks against it. */
    getMedicines: builder.query<Medicine[], { patientId?: string } | void>({
      query: (args) => ({
        url: PATHS.medicines,
        params: args?.patientId ? { patientId: args.patientId } : undefined,
      }),
      transformResponse: getData<Medicine[]>,
      providesTags: ["Medicine"],
    }),
    getMedicalTests: builder.query<MedicalTest[], void>({
      query: () => PATHS.tests,
      transformResponse: getData<MedicalTest[]>,
      providesTags: ["MedicalTest"],
    }),
    saveListItem: builder.mutation<
      unknown,
      {
        type: ListType;
        id?: string;
        data: MedicineInput | MedicalTestInput | { isActive: boolean };
      }
    >({
      query: ({ type, id, data }) => ({
        url: id ? `${PATHS[type]}/${id}` : PATHS[type],
        method: id ? "PUT" : "POST",
        body: data,
      }),
      invalidatesTags: (_result, _error, { type }) => [TAGS[type], "ActivityLog"],
    }),
    importList: builder.mutation<ImportResult, { type: ListType; items: object[] }>({
      query: ({ type, items }) => ({
        url: `${PATHS[type]}/import`,
        method: "POST",
        body: { items },
      }),
      transformResponse: getData<ImportResult>,
      invalidatesTags: (_result, _error, { type }) => [TAGS[type], "ActivityLog"],
    }),
  }),
});

export const {
  useGetMedicinesQuery,
  useGetMedicalTestsQuery,
  useSaveListItemMutation,
  useImportListMutation,
} = catalogApi;
