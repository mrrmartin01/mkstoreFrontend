import { useGetInventoryQuery } from "@/redux/services/products/productsApiSlice";
import type { ProductsQueryParams } from "@/types/product";

const useGetInventory = (params?: ProductsQueryParams) => {
  const { data, isLoading, isError, isFetching, refetch } =
    useGetInventoryQuery(params);
  return {
    items: data?.items ?? [],
    pagination: data?.pagination,
    isLoading,
    isError,
    isFetching,
    refetch,
  };
};

export default useGetInventory;
