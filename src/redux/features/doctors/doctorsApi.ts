import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
import type { DoctorInput } from "@/src/lib/adminTypes";
import type { PublicDoctor } from "@/src/lib/publicData";
import type { DoctorSchedule } from "@/src/lib/doctorSchedule";

const doctorsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllDoctors: builder.query<PublicDoctor[], void>({
      query: () => ({
        url: "/doctors",
        method: "GET",
      }),
      transformResponse: (response: { data: PublicDoctor[] }) => response.data,
      providesTags: ["Doctor"],
    }),
    getDoctorPage: builder.query<Page<PublicDoctor>, number>({
      query: (page) => ({ url: "/doctors", params: { page } }),
      transformResponse: getPage<Page<PublicDoctor>>,
      providesTags: ["Doctor"],
    }),
    getDoctorById: builder.query<PublicDoctor, string>({
      query: (id) => ({
        url: `/doctors/${id}`,
        method: "GET",
      }),
      transformResponse: (response: { data: PublicDoctor }) => response.data,
      providesTags: ["Doctor"],
    }),
    createDoctor: builder.mutation<unknown, DoctorInput>({
      query: (data) => ({
        url: "/doctors",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Doctor"],
    }),
    updateDoctor: builder.mutation<unknown, { id: string } & DoctorInput>({
      query: ({ id, ...data }) => ({
        url: `/doctors/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Doctor"],
    }),
    updateSchedule: builder.mutation<
      unknown,
      { doctorId: string; schedule: DoctorSchedule }
    >({
      query: ({ doctorId, schedule }) => ({
        url: `/doctors/${doctorId}/schedule`,
        method: "PUT",
        body: schedule,
      }),
      invalidatesTags: ["Doctor", "Appointment", "Queue"],
    }),
    deleteDoctor: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/doctors/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Doctor"],
    }),
  }),
});

export const {
  useGetAllDoctorsQuery,
  useGetDoctorPageQuery,
  useGetDoctorByIdQuery,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
  useUpdateScheduleMutation,
  useDeleteDoctorMutation,
} = doctorsApi;
