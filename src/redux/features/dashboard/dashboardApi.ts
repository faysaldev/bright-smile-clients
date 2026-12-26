import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { ActivityLog, Dashboard } from "@/src/lib/adminTypes";

const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<Dashboard, void>({
      query: () => ({
        url: "/dashboard",
        method: "GET",
      }),
      transformResponse: (response: { data: Dashboard }) => response.data,
      providesTags: ["Dashboard"],
    }),
    getActivityLogs: builder.query<ActivityLog[], void>({
      query: () => ({
        url: "/activity-logs",
        method: "GET",
      }),
      transformResponse: (response: { data: ActivityLog[] }) => response.data,
      providesTags: ["ActivityLog"],
    }),
  }),
});

export const { useGetDashboardStatsQuery, useGetActivityLogsQuery } = dashboardApi;
