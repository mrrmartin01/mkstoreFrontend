import { useGetOrderQuery } from "@/redux/services/orders/ordersApiSlice";
import { useAppSelector } from "@/redux/reduxHook";

const useGetOrder = (id: string) => {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { data: order, isLoading, isError, refetch } = useGetOrderQuery(id, {
    skip: !id || !isAuthenticated,
  });
  return { order, isLoading, isError, refetch };
};

export default useGetOrder;
