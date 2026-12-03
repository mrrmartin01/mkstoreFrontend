import {
  useGetCustomerReportQuery,
  useGetReportsOverviewQuery,
  useGetSalesReportQuery,
  useGetStockReportQuery,
} from "@/redux/services/reports/reportsApiSlice";
import type { SalesPeriod } from "@/types/report";

export const useGetReportsOverview = () => {
  const { data, isLoading, isError, refetch } = useGetReportsOverviewQuery();
  return { overview: data, isLoading, isError, refetch };
};

export const useGetSalesReport = (period: SalesPeriod) => {
  const { data, isLoading, isError, isFetching } = useGetSalesReportQuery(period);
  return { report: data, isLoading, isError, isFetching };
};

export const useGetStockReport = () => {
  const { data, isLoading } = useGetStockReportQuery();
  return { stock: data, isLoading };
};

export const useGetCustomerReport = () => {
  const { data, isLoading } = useGetCustomerReportQuery();
  return { customers: data ?? [], isLoading };
};
