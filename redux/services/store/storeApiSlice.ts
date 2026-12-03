import type { ApiEnvelope } from "@/types/user";
import type {
  CreatePromotionInput,
  PosCatalogueItem,
  Promotion,
  Review,
  StoreSettings,
  WishlistItem,
} from "@/types/store";
import { apiSlice } from "../apiSlice";

export const storeApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<StoreSettings, void>({
      query: () => "/settings",
      transformResponse: (response: ApiEnvelope<StoreSettings>) => response.data,
      providesTags: ["Settings"],
    }),
    updateSettings: builder.mutation<
      StoreSettings,
      { deliveryFee: number; taxPercent: number; vatPercent: number }
    >({
      query: (body) => ({ url: "/settings", method: "PATCH", body }),
      transformResponse: (response: ApiEnvelope<StoreSettings>) => response.data,
      invalidatesTags: ["Settings"],
    }),
    getPromos: builder.query<Promotion[], void>({
      query: () => "/promos",
      transformResponse: (response: ApiEnvelope<Promotion[]>) => response.data,
      providesTags: ["Promos"],
    }),
    createPromo: builder.mutation<Promotion, CreatePromotionInput>({
      query: (body) => ({ url: "/promos", method: "POST", body }),
      transformResponse: (response: ApiEnvelope<Promotion>) => response.data,
      invalidatesTags: ["Promos"],
    }),
    approvePromo: builder.mutation<Promotion, string>({
      query: (id) => ({ url: `/promos/${id}/approve`, method: "POST" }),
      transformResponse: (response: ApiEnvelope<Promotion>) => response.data,
      invalidatesTags: ["Promos"],
    }),
    rejectPromo: builder.mutation<Promotion, string>({
      query: (id) => ({ url: `/promos/${id}/reject`, method: "POST" }),
      transformResponse: (response: ApiEnvelope<Promotion>) => response.data,
      invalidatesTags: ["Promos"],
    }),
    getWishlist: builder.query<WishlistItem[], void>({
      query: () => "/wishlist",
      transformResponse: (response: ApiEnvelope<WishlistItem[]>) => response.data,
      providesTags: ["Wishlist"],
    }),
    addWishlist: builder.mutation<WishlistItem[], string>({
      query: (productId) => ({
        url: "/wishlist",
        method: "POST",
        body: { productId },
      }),
      transformResponse: (response: ApiEnvelope<WishlistItem[]>) => response.data,
      invalidatesTags: ["Wishlist"],
    }),
    removeWishlist: builder.mutation<WishlistItem[], string>({
      query: (productId) => ({ url: `/wishlist/${productId}`, method: "DELETE" }),
      transformResponse: (response: ApiEnvelope<WishlistItem[]>) => response.data,
      invalidatesTags: ["Wishlist"],
    }),
    getReviews: builder.query<Review[], string>({
      query: (productId) => `/products/${productId}/reviews`,
      transformResponse: (response: ApiEnvelope<Review[]>) => response.data,
      providesTags: (_r, _e, productId) => [{ type: "Reviews", id: productId }],
    }),
    createReview: builder.mutation<
      Review,
      { productId: string; rating: number; body?: string }
    >({
      query: ({ productId, ...body }) => ({
        url: `/products/${productId}/reviews`,
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Review>) => response.data,
      invalidatesTags: (_r, _e, { productId }) => [{ type: "Reviews", id: productId }],
    }),
    hideReview: builder.mutation<Review, { id: string; productId: string }>({
      query: ({ id }) => ({ url: `/reviews/${id}/hide`, method: "PATCH" }),
      transformResponse: (response: ApiEnvelope<Review>) => response.data,
      invalidatesTags: (_r, _e, { productId }) => [{ type: "Reviews", id: productId }],
    }),
    getPosCatalogue: builder.query<PosCatalogueItem[], void>({
      query: () => "/pos/catalogue",
      transformResponse: (response: ApiEnvelope<PosCatalogueItem[]>) =>
        response.data,
      providesTags: ["PosCatalogue"],
    }),
  }),
});

export const {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
  useGetPromosQuery,
  useCreatePromoMutation,
  useApprovePromoMutation,
  useRejectPromoMutation,
  useGetWishlistQuery,
  useAddWishlistMutation,
  useRemoveWishlistMutation,
  useGetReviewsQuery,
  useCreateReviewMutation,
  useHideReviewMutation,
  useGetPosCatalogueQuery,
} = storeApiSlice;
