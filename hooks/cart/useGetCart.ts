import { useGetCartQuery } from "@/api/services/cart/cartApiSlice";
import { useAppSelector } from "@/api/reduxHook";

const useGetCart = () => {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { data: cart, isLoading, isError, refetch } = useGetCartQuery(undefined, {
    skip: !isAuthenticated,
  });
  return { cart, isLoading, isError, refetch };
};

export default useGetCart;
