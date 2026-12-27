import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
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
    getActivityLogs: builder.query<
      Page<ActivityLog>,
      { page: number; modules?: string; search?: string }
    >({
      query: (params) => ({ url: "/activity-logs", params }),
      transformResponse: getPage<Page<ActivityLog>>,
      providesTags: ["ActivityLog"],
    }),
  }),
});

export const { useGetDashboardStatsQuery, useGetActivityLogsQuery } = dashboardApi;
