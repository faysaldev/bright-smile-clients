import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Booking, BookingStatus, NewBooking } from "@/src/lib/adminTypes";

const appointmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    checkAvailability: builder.query({
      query: (params) => ({
        url: "/appointments/availability",
        method: "GET",
        params,
      }),
      transformResponse: (response: any) => response.data,
      providesTags: ["Appointment"],
    }),
    createAppointment: builder.mutation<{ serial: number; trackingToken: string }, NewBooking>({
      query: (data) => ({
        url: "/appointments",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { data: { serial: number; trackingToken: string } }) => response.data,
      invalidatesTags: ["Appointment", "Queue", "Dashboard"],
    }),
    getAllAppointments: builder.query<Booking[], { status?: BookingStatus }>({
      query: (params) => ({
        url: "/appointments",
        method: "GET",
        params,
      }),
      transformResponse: (response: { data: Booking[] }) => response.data,
      providesTags: ["Appointment"],
    }),
    updateAppointmentStatus: builder.mutation<unknown, { id: string; status: BookingStatus }>({
      query: ({ id, ...data }) => ({
        url: `/appointments/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Appointment", "Queue", "Dashboard"],
    }),
    deleteAppointment: builder.mutation<unknown, { id: string }>({
      query: ({ id }) => ({
        url: `/appointments/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Appointment", "Queue", "Dashboard"],
    }),
  }),
});

export const {
  useCheckAvailabilityQuery,
  useCreateAppointmentMutation,
  useGetAllAppointmentsQuery,
  useUpdateAppointmentStatusMutation,
  useDeleteAppointmentMutation,
} = appointmentsApi;
