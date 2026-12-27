import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Page } from "@/src/lib/page";
import type {
  Dose,
  DoseSet,
  OpenedPrescription,
  Prescription,
  PrescriptionStart,
} from "@/src/lib/careTypes";

export interface PrescriptionInput {
  teeth: number[];
  problem: string;
  medicines: (Dose & { acceptedAllergy?: string })[];
  testIds: string[];
  advice: string;
  nextVisit: string;
}

const getData = <T,>(response: { data: T }) => response.data;

const SIGNED = ["Prescription", "Queue"] as const;

const prescriptionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPrescriptionStart: builder.query<PrescriptionStart, string>({
      query: (appointmentId) => `/prescriptions/start/${appointmentId}`,
      transformResponse: getData<PrescriptionStart>,
      providesTags: ["Patient", "Prescription"],
    }),
    getPrescription: builder.query<Prescription, string>({
      query: (id) => `/prescriptions/${id}`,
      transformResponse: getData<Prescription>,
      providesTags: ["Prescription"],
    }),
    getUsualDoses: builder.query<Dose[], void>({
      query: () => "/prescriptions/usual",
      transformResponse: getData<Dose[]>,
      providesTags: ["Prescription"],
    }),
    signPrescription: builder.mutation<
      { _id: string },
      PrescriptionInput & { appointmentId: string }
    >({
      query: (body) => ({ url: "/prescriptions", method: "POST", body }),
      transformResponse: getData<{ _id: string }>,
      invalidatesTags: [...SIGNED],
    }),
    correctPrescription: builder.mutation<
      { _id: string },
      PrescriptionInput & { id: string; reason: string }
    >({
      query: ({ id, ...body }) => ({ url: `/prescriptions/${id}/correct`, method: "POST", body }),
      transformResponse: getData<{ _id: string }>,
      invalidatesTags: [...SIGNED],
    }),
    /** For patients, who have no login. */
    openPrescription: builder.mutation<OpenedPrescription, { token: string; digits: string }>({
      query: ({ token, digits }) => ({
        url: `/prescriptions/open/${encodeURIComponent(token)}`,
        method: "POST",
        body: { digits },
      }),
      transformResponse: getData<OpenedPrescription>,
    }),
    emailPrescription: builder.mutation<unknown, { id: string; email: string }>({
      query: ({ id, email }) => ({
        url: `/prescriptions/${id}/email`,
        method: "POST",
        body: { email },
      }),
    }),
    unlockPrescription: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/prescriptions/${id}/unlock`, method: "POST" }),
      invalidatesTags: ["Prescription"],
    }),
    getDoseSets: builder.query<DoseSet[], void>({
      query: () => "/dose-sets",
      transformResponse: getData<DoseSet[]>,
      providesTags: ["DoseSet"],
    }),
    getDoseSetPage: builder.query<Page<DoseSet>, number>({
      query: (page) => ({ url: "/dose-sets", params: { page } }),
      transformResponse: getData<Page<DoseSet>>,
      providesTags: ["DoseSet"],
    }),
    saveDoseSet: builder.mutation<unknown, { id?: string; name: string; medicines: Dose[] }>({
      query: ({ id, ...body }) => ({
        url: id ? `/dose-sets/${id}` : "/dose-sets",
        method: id ? "PUT" : "POST",
        body,
      }),
      invalidatesTags: ["DoseSet"],
    }),
    deleteDoseSet: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/dose-sets/${id}`, method: "DELETE" }),
      invalidatesTags: ["DoseSet"],
    }),
  }),
});

export const {
  useGetPrescriptionStartQuery,
  useGetPrescriptionQuery,
  useGetUsualDosesQuery,
  useSignPrescriptionMutation,
  useCorrectPrescriptionMutation,
  useOpenPrescriptionMutation,
  useEmailPrescriptionMutation,
  useUnlockPrescriptionMutation,
  useGetDoseSetsQuery,
  useGetDoseSetPageQuery,
  useSaveDoseSetMutation,
  useDeleteDoseSetMutation,
} = prescriptionsApi;
