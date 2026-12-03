import type { ApiEnvelope } from "@/types/user";
import type { Order, PaymentProvider } from "@/types/order";
import { apiSlice } from "../apiSlice";

export type CreatePosSaleInput = {
  items: Array<{ variantId: string; quantity: number }>;
  paymentMethod: Extract<PaymentProvider, "CASH" | "CARD">;
  customerName?: string;
  clientSaleId?: string;
  promoCode?: string;
};

export const posApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createPosSale: builder.mutation<Order, CreatePosSaleInput>({
      query: (body) => ({
        url: "/pos/sales",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Order>) => response.data,
      invalidatesTags: [
        { type: "Orders", id: "LIST" },
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
        { type: "Reports", id: "OVERVIEW" },
        "PosCatalogue",
      ],
    }),
  }),
});

export const { useCreatePosSaleMutation } = posApiSlice;
