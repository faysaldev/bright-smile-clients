import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { DoctorSchedule } from "@/src/lib/doctorSchedule";

const doctorsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllDoctors: builder.query({
      query: () => ({
        url: "/doctors",
        method: "GET",
      }),
      transformResponse: (response: any) => response.data,
      providesTags: ["Doctor"],
    }),
    getDoctorById: builder.query({
      query: (id) => ({
        url: `/doctors/${id}`,
        method: "GET",
      }),
      transformResponse: (response: any) => response.data,
      providesTags: ["Doctor"],
    }),
    createDoctor: builder.mutation({
      query: (data) => ({
        url: "/doctors",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response.data,
      invalidatesTags: ["Doctor"],
    }),
    updateDoctor: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/doctors/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: any) => response.data,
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
    deleteDoctor: builder.mutation({
      query: (id) => ({
        url: `/doctors/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: any) => response.data,
      invalidatesTags: ["Doctor"],
    }),
  }),
});

export const {
  useGetAllDoctorsQuery,
  useGetDoctorByIdQuery,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
  useUpdateScheduleMutation,
  useDeleteDoctorMutation,
} = doctorsApi;
