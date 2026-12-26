import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { ClinicSettings } from "@/src/lib/clinicSettings";

const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<ClinicSettings, void>({
      query: () => ({
        url: "/settings",
        method: "GET",
      }),
      transformResponse: (response: { data: ClinicSettings }) => response.data,
      providesTags: ["Setting"],
    }),
    updateSettings: builder.mutation<ClinicSettings, ClinicSettings>({
      query: (data) => ({
        url: "/settings",
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: ClinicSettings }) => response.data,
      invalidatesTags: ["Setting"],
    }),
  }),
});

export const { useGetSettingsQuery, useUpdateSettingsMutation } = settingsApi;
