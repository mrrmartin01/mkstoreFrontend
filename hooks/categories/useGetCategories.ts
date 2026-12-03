import { useGetCategoriesQuery } from "@/api/services/categories/categoriesApiSlice";

const useGetCategories = () => {
  const { data, isLoading, isError } = useGetCategoriesQuery();
  return {
    categories: data ?? [],
    isLoading,
    isError,
  };
};

export default useGetCategories;
