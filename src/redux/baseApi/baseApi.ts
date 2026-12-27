import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { toast } from "sonner";
import type { RootState } from "@/src/redux/store/store";
import { logout } from "@/src/redux/features/auth/authSlice";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token?.replace(/['\"]+/g, "");
    if (token) {
      headers.set("authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

// Logging out makes the admin layout redirect to the login page
const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const isLoggedIn = !!(api.getState() as RootState).auth.token;
  if (result.error?.status === 401 && isLoggedIn) {
    api.dispatch(logout());
    toast.error("Your session has expired. Please log in again.");
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery,
  // Keep fetched data cached for 5 minutes to avoid redundant API calls
  keepUnusedDataFor: 300,
  tagTypes: [
    "User",
    "Doctor",
    "Service",
    "Blog",
    "Appointment",
    "Contact",
    "Testimonial",
    "Setting",
    "Asset",
    "Dashboard",
    "ActivityLog",
    "Queue",
    "Staff",
    "Medicine",
    "SavedMedicine",
    "MedicalTest",
    "Patient",
    "Prescription",
    "DoseSet",
  ],
  endpoints: () => ({}),
});
