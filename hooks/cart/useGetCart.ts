import { useGetCartQuery } from "@/redux/services/cart/cartApiSlice";
import { useAppSelector } from "@/redux/reduxHook";

const useGetCart = () => {
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { data: cart, isLoading, isError, refetch } = useGetCartQuery(undefined, {
    skip: !isAuthenticated,
  });
  return { cart, isLoading, isError, refetch };
};

export default useGetCart;
