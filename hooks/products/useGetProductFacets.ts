import { useGetProductFacetsQuery } from "@/redux/services/products/productsApiSlice";

const useGetProductFacets = () => {
  const { data, isLoading, isError } = useGetProductFacetsQuery();
  return {
    facets: data,
    isLoading,
    isError,
  };
};

export default useGetProductFacets;
