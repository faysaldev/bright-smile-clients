import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";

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
    getStaff: builder.query<Page<StaffMember>, number>({
      query: (page) => ({ url: "/staff", params: { page } }),
      transformResponse: getPage<Page<StaffMember>>,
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
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
} = staffApi;
