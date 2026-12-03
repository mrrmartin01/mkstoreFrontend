import { useGetProductsQuery } from "@/redux/services/products/productsApiSlice";
import type { ProductsQueryParams } from "@/types/product";

const useGetProducts = (params?: ProductsQueryParams) => {
  const { data, isLoading, isError, isFetching, refetch } =
    useGetProductsQuery(params);
  return {
    products: data?.items ?? [],
    pagination: data?.pagination,
    isLoading,
    isError,
    isFetching,
    refetch,
  };
};

export default useGetProducts;
