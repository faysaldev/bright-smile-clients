import { baseApi } from "@/src/redux/baseApi/baseApi";

export interface StaffMember {
  _id: string;
  name: string;
  email: string;
  role: "doctor" | "receptionist";
  doctor: { _id: string; name: string } | null;
  isActive: boolean;
}

export interface NewStaff {
  role: "doctor" | "receptionist";
  name: string;
  email: string;
  password: string;
  doctorId?: string;
}

const staffApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllStaff: builder.query<StaffMember[], void>({
      query: () => "/staff",
      transformResponse: (response: { data: StaffMember[] }) => response.data,
      providesTags: ["Staff"],
    }),
    createStaff: builder.mutation<unknown, NewStaff>({
      query: (body) => ({ url: "/staff", method: "POST", body }),
      invalidatesTags: ["Staff"],
    }),
    updateStaff: builder.mutation<
      unknown,
      { id: string; password?: string; isActive?: boolean }
    >({
      query: ({ id, ...body }) => ({ url: `/staff/${id}`, method: "PUT", body }),
      invalidatesTags: ["Staff"],
    }),
  }),
});

export const {
  useGetAllStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
} = staffApi;
