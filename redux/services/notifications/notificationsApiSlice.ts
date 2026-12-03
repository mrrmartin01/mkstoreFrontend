import type { ApiEnvelope } from "@/types/user";
import { apiSlice } from "@/redux/services/apiSlice";
import type { AppNotification } from "@/types/notification";

export const notificationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getNotifications: builder.query<AppNotification[], { limit?: number } | void>({
      query: (params) => ({
        url: "/notifications",
        params: params?.limit ? { limit: params.limit } : undefined,
      }),
      transformResponse: (response: ApiEnvelope<AppNotification[]>) =>
        response.data,
      providesTags: ["Notifications"],
    }),
    getUnreadNotificationCount: builder.query<{ count: number }, void>({
      query: () => "/notifications/unread-count",
      transformResponse: (response: ApiEnvelope<{ count: number }>) =>
        response.data,
      providesTags: ["Notifications"],
    }),
    markNotificationRead: builder.mutation<AppNotification, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: "PATCH",
      }),
      transformResponse: (response: ApiEnvelope<AppNotification>) =>
        response.data,
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsRead: builder.mutation<{ updated: number }, void>({
      query: () => ({
        url: "/notifications/read-all",
        method: "POST",
      }),
      transformResponse: (response: ApiEnvelope<{ updated: number }>) =>
        response.data,
      invalidatesTags: ["Notifications"],
    }),
  }),
});

export const {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApiSlice;
