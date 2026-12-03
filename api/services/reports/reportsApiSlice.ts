import type { ApiEnvelope } from "@/types/user";
import type {
  CustomerReportRow,
  ReportsOverview,
  SalesPeriod,
  SalesReport,
  StockReport,
} from "@/types/report";
import { apiSlice } from "../apiSlice";

export const reportsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReportsOverview: builder.query<ReportsOverview, void>({
      query: () => "/reports/overview",
      transformResponse: (response: ApiEnvelope<ReportsOverview>) =>
        response.data,
      providesTags: [{ type: "Reports", id: "OVERVIEW" }],
    }),

    getSalesReport: builder.query<SalesReport, SalesPeriod | void>({
      query: (period) => ({
        url: "/reports/sales",
        params: { period: period ?? "daily" },
      }),
      transformResponse: (response: ApiEnvelope<SalesReport>) => response.data,
      providesTags: [{ type: "Reports", id: "SALES" }],
    }),

    getStockReport: builder.query<StockReport, void>({
      query: () => "/reports/stock",
      transformResponse: (response: ApiEnvelope<StockReport>) => response.data,
      providesTags: [{ type: "Reports", id: "STOCK" }],
    }),

    getCustomerReport: builder.query<CustomerReportRow[], void>({
      query: () => "/reports/customers",
      transformResponse: (response: ApiEnvelope<CustomerReportRow[]>) =>
        response.data,
      providesTags: [{ type: "Reports", id: "CUSTOMERS" }],
    }),
  }),
});

export const {
  useGetReportsOverviewQuery,
  useGetSalesReportQuery,
  useGetStockReportQuery,
  useGetCustomerReportQuery,
} = reportsApiSlice;
