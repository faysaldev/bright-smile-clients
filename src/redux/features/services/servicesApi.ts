import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
import type { Treatment, TreatmentInput } from "@/src/lib/adminTypes";

const servicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllServices: builder.query<Treatment[], void>({
      query: () => "/services",
      transformResponse: (response: { data: Treatment[] }) => response.data,
      providesTags: ["Service"],
    }),
    getTreatments: builder.query<Page<Treatment>, number>({
      query: (page) => ({ url: "/services", params: { includeHidden: true, page } }),
      transformResponse: getPage<Page<Treatment>>,
      providesTags: ["Service"],
    }),
    getServiceBySlug: builder.query<Treatment, string>({
      query: (slug) => ({
        url: `/services/${slug}`,
        method: "GET",
      }),
      transformResponse: (response: { data: Treatment }) => response.data,
      providesTags: ["Service"],
    }),
    createService: builder.mutation<unknown, TreatmentInput & { slug: string }>({
      query: (data) => ({
        url: "/services",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Service"],
    }),
    updateService: builder.mutation<unknown, { id: string } & Partial<TreatmentInput>>({
      query: ({ id, ...data }) => ({
        url: `/services/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Service"],
    }),
    deleteService: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/services/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Service"],
    }),
  }),
});

export const {
  useGetAllServicesQuery,
  useGetTreatmentsQuery,
  useGetServiceBySlugQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = servicesApi;
