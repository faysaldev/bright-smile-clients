import { baseApi } from "@/src/redux/baseApi/baseApi";
import { getPage, type Page } from "@/src/lib/page";
import type { Message } from "@/src/lib/adminTypes";

const contactApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    submitContactForm: builder.mutation({
      query: (data) => ({
        url: "/contact",
        method: "POST",
        body: data,
      }),
      transformResponse: (response: any) => response.data,
      invalidatesTags: ["Contact"],
    }),
    getMessages: builder.query<
      Page<Message> & { unread: number },
      { page: number; status?: "open" }
    >({
      query: (params) => ({ url: "/contact", params }),
      transformResponse: getPage<Page<Message> & { unread: number }>,
      providesTags: ["Contact"],
    }),
    getMessage: builder.query<Message, string>({
      query: (id) => `/contact/${id}`,
      transformResponse: getPage<Message>,
      providesTags: ["Contact"],
    }),
    updateInquiryStatus: builder.mutation<unknown, { id: string; status: Message["status"] }>({
      query: ({ id, ...data }) => ({
        url: `/contact/${id}/status`,
        method: "PUT",
        body: data,
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Contact"],
    }),
    replyToInquiry: builder.mutation<unknown, { id: string; reply: string }>({
      query: ({ id, reply }) => ({
        url: `/contact/${id}/reply`,
        method: "PUT",
        body: { reply },
      }),
      transformResponse: (response: { data: unknown }) => response.data,
      invalidatesTags: ["Contact"],
    }),
    deleteInquiry: builder.mutation<unknown, string>({
      query: (id) => ({ url: `/contact/${id}`, method: "DELETE" }),
      invalidatesTags: ["Contact"],
    }),
  }),
});

export const {
  useSubmitContactFormMutation,
  useGetMessagesQuery,
  useGetMessageQuery,
  useUpdateInquiryStatusMutation,
  useReplyToInquiryMutation,
  useDeleteInquiryMutation,
} = contactApi;
