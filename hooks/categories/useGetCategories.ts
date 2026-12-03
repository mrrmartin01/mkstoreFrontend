import { useGetCategoriesQuery } from "@/redux/services/categories/categoriesApiSlice";
import { withoutPlaceholderCategories } from "@/lib/categories";

const useGetCategories = () => {
  const { data, isLoading, isError } = useGetCategoriesQuery();
  return {
    categories: withoutPlaceholderCategories(data ?? []),
    isLoading,
    isError,
  };
};

export default useGetCategories;
