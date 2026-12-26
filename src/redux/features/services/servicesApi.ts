import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Treatment, TreatmentInput } from "@/src/lib/adminTypes";

const servicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllServices: builder.query<Treatment[], { includeHidden?: boolean } | void>({
      query: (params) => ({
        url: "/services",
        method: "GET",
        params: params || undefined,
      }),
      transformResponse: (response: { data: Treatment[] }) => response.data,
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
  useGetServiceBySlugQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = servicesApi;
