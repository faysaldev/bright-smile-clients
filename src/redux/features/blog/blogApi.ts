import { baseApi } from "@/src/redux/baseApi/baseApi";
import type { Article, ArticleInput } from "@/src/lib/adminTypes";

const blogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllPosts: builder.query<{ posts: Article[] }, { includeHidden?: boolean; limit?: number }>({
      query: (params) => ({
        url: "/blog",
        method: "GET",
        params,
      }),
      transformResponse: (response: { data: { posts: Article[] } }) => response.data,
      providesTags: ["Blog"],
    }),
    getPostBySlug: builder.query<Article, string>({
      query: (slug) => ({
        url: `/blog/${slug}`,
        method: "GET",
      }),
      transformResponse: (response: { data: Article }) => response.data,
      providesTags: ["Blog"],
    }),
    createPost: builder.mutation<Article, ArticleInput & { slug: string }>({
      query: (data) => ({
        url: "/blog",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: { data: Article }) => response.data,
      invalidatesTags: ["Blog"],
    }),
    updatePost: builder.mutation<Article, { id: string } & Partial<ArticleInput>>({
      query: ({ id, ...data }) => ({
        url: `/blog/${id}`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: Article }) => response.data,
      invalidatesTags: ["Blog"],
    }),
    deletePost: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/blog/${id}`,
        method: "DELETE",
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Blog"],
    }),
  }),
});

export const {
  useGetAllPostsQuery,
  useGetPostBySlugQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
} = blogApi;
