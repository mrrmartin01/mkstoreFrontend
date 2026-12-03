import { useGetProductQuery } from "@/api/services/products/productsApiSlice";

const useGetProduct = (id: string, skip = false) => {
  const { data: product, isLoading, isError, refetch } = useGetProductQuery(id, {
    skip: !id || skip,
  });
  return { product, isLoading, isError, refetch };
};

export default useGetProduct;
