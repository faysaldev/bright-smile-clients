import { baseApi } from "@/src/redux/baseApi/baseApi";

export type QueueStatus =
  | "waiting"
  | "checked_in"
  | "in_progress"
  | "done"
  | "skipped";

export interface QueuePatient {
  _id: string;
  serial: number;
  timeSlot: string;
  isWalkIn: boolean;
  queueStatus: QueueStatus;
  status: string;
  service: string;
  patientInfo: {
    name: string;
    phone: string;
    isNewPatient: boolean;
    notes?: string;
  };
  trackingToken: string;
  /** Health details, only sent to doctors and admins */
  care?: {
    patientId: string;
    allergies: string[];
    allergiesChecked: boolean;
    prescriptionId: string | null;
  } | null;
}

export interface Queue {
  doctor: { _id: string; name: string };
  date: string;
  isWorkingDay: boolean;
  delayMinutes: number;
  currentId: string | null;
  patients: QueuePatient[];
}

export interface Tracking {
  serial: number | null;
  timeSlot: string;
  isWalkIn: boolean;
  date: string;
  doctorName: string;
  phase: "today" | "upcoming" | "past";
  status: string;
  queueStatus: QueueStatus;
  /** The secret part of the prescription link, once it is signed */
  prescriptionToken?: string | null;
  nowServing?: number | null;
  delayMinutes?: number;
  peopleAhead?: number;
  aheadSerials?: number[];
  estimatedWaitMinutes?: number;
}

export interface WaitingRoomDoctor {
  doctorId: string;
  doctorName: string;
  nowServing: number | null;
  next: number[];
  delayMinutes: number;
}

interface WalkIn {
  doctorId: string;
  serviceId: string;
  name: string;
  phone: string;
  email: string;
  isNewPatient: boolean;
}

const getData = <T,>(response: { data: T }) => response.data;

const queueApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQueue: builder.query<Queue, string>({
      query: (doctorId) => `/queue/${doctorId}`,
      transformResponse: getData<Queue>,
      providesTags: ["Queue"],
    }),
    callNext: builder.mutation<
      Queue,
      { doctorId: string; currentId: string | null }
    >({
      query: ({ doctorId, ...body }) => ({
        url: `/queue/${doctorId}/next`,
        method: "POST",
        body,
      }),
      transformResponse: getData<Queue>,
      invalidatesTags: ["Queue", "Appointment"],
    }),
    finishPatient: builder.mutation<
      Queue,
      { doctorId: string; currentId: string; outcome: "done" | "skipped" }
    >({
      query: ({ doctorId, ...body }) => ({
        url: `/queue/${doctorId}/finish`,
        method: "POST",
        body,
      }),
      transformResponse: getData<Queue>,
      invalidatesTags: ["Queue", "Appointment"],
    }),
    setPatientState: builder.mutation<
      Queue,
      {
        doctorId: string;
        appointmentId: string;
        state: "waiting" | "checked_in" | "skipped";
      }
    >({
      query: ({ doctorId, appointmentId, state }) => ({
        url: `/queue/${doctorId}/patients/${appointmentId}`,
        method: "PUT",
        body: { state },
      }),
      transformResponse: getData<Queue>,
      invalidatesTags: ["Queue", "Appointment"],
    }),
    setDelay: builder.mutation<Queue, { doctorId: string; minutes: number }>({
      query: ({ doctorId, minutes }) => ({
        url: `/queue/${doctorId}/delay`,
        method: "PUT",
        body: { minutes },
      }),
      transformResponse: getData<Queue>,
      invalidatesTags: ["Queue"],
    }),
    addWalkIn: builder.mutation<
      { serial: number; trackingToken: string },
      WalkIn
    >({
      query: ({ doctorId, ...body }) => ({
        url: `/queue/${doctorId}/walk-ins`,
        method: "POST",
        body,
      }),
      transformResponse: getData<{ serial: number; trackingToken: string }>,
      invalidatesTags: ["Queue", "Appointment"],
    }),
    getTracking: builder.query<Tracking, string>({
      query: (token) => `/queue/track/${encodeURIComponent(token)}`,
      transformResponse: getData<Tracking>,
    }),
    getWaitingRoom: builder.query<WaitingRoomDoctor[], void>({
      query: () => "/queue/display",
      transformResponse: getData<WaitingRoomDoctor[]>,
    }),
  }),
});

export const {
  useGetQueueQuery,
  useCallNextMutation,
  useFinishPatientMutation,
  useSetPatientStateMutation,
  useSetDelayMutation,
  useAddWalkInMutation,
  useGetTrackingQuery,
  useGetWaitingRoomQuery,
} = queueApi;
