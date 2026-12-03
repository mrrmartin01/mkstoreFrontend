import type { ApiEnvelope } from "@/types/user";
import type {
  AddCartItemInput,
  Cart,
  UpdateCartItemInput,
} from "@/types/cart";
import { apiSlice } from "../apiSlice";

export const cartApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<Cart, void>({
      query: () => "/cart",
      transformResponse: (response: ApiEnvelope<Cart>) => {
        if (typeof window !== "undefined" && response.data.guestToken) {
          localStorage.setItem("mk_guest", response.data.guestToken);
        }
        return response.data;
      },
      providesTags: ["Cart"],
    }),

    addCartItem: builder.mutation<Cart, AddCartItemInput>({
      query: (body) => ({
        url: "/cart/items",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Cart>) => response.data,
      invalidatesTags: ["Cart"],
    }),

    updateCartItem: builder.mutation<
      Cart,
      { variantId: string; data: UpdateCartItemInput }
    >({
      query: ({ variantId, data }) => ({
        url: `/cart/items/${variantId}`,
        method: "PATCH",
        body: data,
      }),
      transformResponse: (response: ApiEnvelope<Cart>) => response.data,
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<Cart, string>({
      query: (variantId) => ({
        url: `/cart/items/${variantId}`,
        method: "DELETE",
      }),
      transformResponse: (response: ApiEnvelope<Cart>) => response.data,
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<void, void>({
      query: () => ({
        url: "/cart",
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} = cartApiSlice;
