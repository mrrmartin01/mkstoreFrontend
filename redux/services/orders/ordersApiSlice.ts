import type { ApiEnvelope, AuthTokens } from "@/types/user";
import { setAuth } from "@/redux/features/auth/authSlice";
import type {
  CreateOrderInput,
  InitializePaymentResult,
  Order,
  OrdersQueryParams,
  PaginatedOrders,
  RecordRefundInput,
  UpdateOrderStatusInput,
} from "@/types/order";
import { apiSlice } from "../apiSlice";

export const ordersApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<PaginatedOrders, OrdersQueryParams | void>({
      query: (params) => ({
        url: "/orders",
        params: params ?? undefined,
      }),
      transformResponse: (response: ApiEnvelope<PaginatedOrders>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({
                type: "Orders" as const,
                id,
              })),
              { type: "Orders", id: "LIST" },
            ]
          : [{ type: "Orders", id: "LIST" }],
    }),

    getOrder: builder.query<Order, string>({
      query: (id) => `/orders/${id}`,
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Orders", id }],
    }),

    createOrder: builder.mutation<Order, CreateOrderInput>({
      query: (body) => ({
        url: body.email ? "/orders/guest" : "/orders",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Order | (AuthTokens & { order: Order })>) => {
        const payload = response.data;
        if (payload && typeof payload === "object" && "order" in payload) {
          const guest = payload as AuthTokens & { order: Order };
          if (typeof window !== "undefined") {
            localStorage.setItem("accessToken", guest.accessToken);
          }
          return Object.assign(guest.order, { guestUser: guest.user });
        }
        return payload as Order;
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const guestUser = (data as Order & { guestUser?: AuthTokens["user"] }).guestUser;
          if (guestUser) dispatch(setAuth(guestUser));
        } catch {
          // handled by caller
        }
      },
      invalidatesTags: [
        { type: "Orders", id: "LIST" },
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
        "Cart",
      ],
    }),

    cancelOrder: builder.mutation<Order, string>({
      query: (id) => ({
        url: `/orders/${id}/cancel`,
        method: "POST",
      }),
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: "Orders", id },
        { type: "Orders", id: "LIST" },
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
      ],
    }),

    recordRefund: builder.mutation<
      Order,
      { id: string; data?: RecordRefundInput }
    >({
      query: ({ id, data }) => ({
        url: `/orders/${id}/refund`,
        method: "POST",
        body: data ?? {},
      }),
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Orders", id },
        { type: "Orders", id: "LIST" },
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
      ],
    }),

    initializePayment: builder.mutation<InitializePaymentResult, string>({
      query: (id) => ({
        url: `/orders/${id}/pay`,
        method: "POST",
      }),
      transformResponse: (response: ApiEnvelope<InitializePaymentResult>) =>
        response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: "Orders", id },
        { type: "Orders", id: "LIST" },
      ],
    }),

    verifyPayment: builder.mutation<Order, string>({
      query: (reference) => ({
        url: "/payments/verify",
        method: "POST",
        body: { reference },
      }),
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      invalidatesTags: (result) =>
        result
          ? [
              { type: "Orders", id: result.id },
              { type: "Orders", id: "LIST" },
              { type: "Products", id: "LIST" },
              { type: "Inventory", id: "LIST" },
            ]
          : [{ type: "Orders", id: "LIST" }],
    }),

    updateOrderStatus: builder.mutation<
      Order,
      { id: string; data: UpdateOrderStatusInput }
    >({
      query: ({ id, data }) => ({
        url: `/orders/${id}/status`,
        method: "PATCH",
        body: data,
      }),
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Orders", id },
        { type: "Orders", id: "LIST" },
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
  useCancelOrderMutation,
  useRecordRefundMutation,
  useInitializePaymentMutation,
  useVerifyPaymentMutation,
  useUpdateOrderStatusMutation,
} = ordersApiSlice;
