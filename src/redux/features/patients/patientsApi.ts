import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Health, Patient, PatientRecord, PatientRow } from "@/src/lib/careTypes";

const getData = <T,>(response: { data: T }) => response.data;

const patientsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPatients: builder.query<{ patients: PatientRow[]; hasMore: boolean }, string>({
      query: (search) => ({ url: "/patients", params: search ? { search } : undefined }),
      transformResponse: getData<{ patients: PatientRow[]; hasMore: boolean }>,
      providesTags: ["Patient"],
    }),
    getPatient: builder.query<PatientRecord, string>({
      query: (id) => `/patients/${id}`,
      transformResponse: getData<PatientRecord>,
      providesTags: ["Patient", "Prescription"],
    }),
    saveHealth: builder.mutation<Patient, { id: string } & Health>({
      query: ({ id, ...body }) => ({ url: `/patients/${id}/health`, method: "PUT", body }),
      transformResponse: getData<Patient>,
      // The medicine list says which ones the patient is allergic to
      invalidatesTags: ["Patient", "Medicine", "Queue"],
    }),
  }),
});

export const { useGetPatientsQuery, useGetPatientQuery, useSaveHealthMutation } = patientsApi;
