import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Story, StoryInput } from "@/src/lib/adminTypes";

const testimonialsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTestimonials: builder.query<Story[], { includeHidden?: boolean } | void>({
      query: (params) => ({
        url: "/testimonials",
        method: "GET",
        params: params || undefined,
      }),
      transformResponse: (response: { data: Story[] }) => response.data,
      providesTags: ["Testimonial"],
    }),
    addTestimonial: builder.mutation<unknown, StoryInput>({
      query: (data) => ({
        url: "/testimonials",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Testimonial"],
    }),
    updateTestimonial: builder.mutation<unknown, { id: string } & Partial<StoryInput>>({
      query: ({ id, ...data }) => ({
        url: `/testimonials/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Testimonial"],
    }),
    deleteTestimonial: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/testimonials/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Testimonial"],
    }),
  }),
});

export const {
  useGetTestimonialsQuery,
  useAddTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
} = testimonialsApi;
