import { apiSlice } from "@/redux/services/apiSlice";
import type {
  CreateCustomerReturnInput,
  CreateStoreReturnInput,
  GoodsReturn,
  ReviewReturnInput,
} from "@/types/returns";

export const returnsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReturns: builder.query<GoodsReturn[], void>({
      query: () => "/returns",
      providesTags: ["Returns"],
    }),
    createCustomerReturn: builder.mutation<GoodsReturn, CreateCustomerReturnInput>({
      query: (body) => ({
        url: "/returns/customer",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Returns", "Notifications"],
    }),
    createStoreReturn: builder.mutation<GoodsReturn, CreateStoreReturnInput>({
      query: (body) => ({
        url: "/returns/store",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Returns", "Inventory"],
    }),
    reviewReturn: builder.mutation<
      GoodsReturn,
      { id: string; body: ReviewReturnInput }
    >({
      query: ({ id, body }) => ({
        url: `/returns/${id}/review`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Returns", "Notifications", "Orders"],
    }),
  }),
});

export const {
  useGetReturnsQuery,
  useCreateCustomerReturnMutation,
  useCreateStoreReturnMutation,
  useReviewReturnMutation,
} = returnsApiSlice;
