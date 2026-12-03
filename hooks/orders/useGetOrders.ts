import { useGetOrdersQuery } from "@/redux/services/orders/ordersApiSlice";
import { useAppSelector } from "@/redux/reduxHook";
import type { OrdersQueryParams } from "@/types/order";

const useGetOrders = (params?: OrdersQueryParams) => {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { data, isLoading, isError, refetch } = useGetOrdersQuery(params, {
    skip: !isAuthenticated,
  });
  return {
    orders: data?.items ?? [],
    pagination: data?.pagination,
    isLoading,
    isError,
    refetch,
  };
};

export default useGetOrders;
