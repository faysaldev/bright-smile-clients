import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
import type { Article, ArticleInput } from "@/src/lib/adminTypes";

const blogApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getArticles: builder.query<
      Page<Article>,
      { page: number; status?: "Draft" | "Published"; search?: string }
    >({
      query: (params) => ({ url: "/blog/manage/page", params }),
      transformResponse: getPage<Page<Article>>,
      providesTags: ["Blog"],
    }),
    getArticle: builder.query<Article, string>({
      query: (id) => `/blog/manage/${id}`,
      transformResponse: getPage<Article>,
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
  useGetArticlesQuery,
  useGetArticleQuery,
  useGetPostBySlugQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
} = blogApi;
