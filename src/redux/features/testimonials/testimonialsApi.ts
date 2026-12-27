import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
import type { Story, StoryInput } from "@/src/lib/adminTypes";

const testimonialsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStories: builder.query<Page<Story>, number>({
      query: (page) => ({ url: "/testimonials", params: { includeHidden: true, page } }),
      transformResponse: getPage<Page<Story>>,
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
  useGetStoriesQuery,
  useAddTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
} = testimonialsApi;
