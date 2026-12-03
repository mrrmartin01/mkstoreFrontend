import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from "@/redux/services/categories/categoriesApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/types/category";

const getErrorMessage = (err: unknown, fallback: string) => {
  if (typeof err === "object" && err !== null) {
    const error = err as FetchBaseQueryError & {
      data?: { message?: string | string[] };
    };
    if (error.data?.message) {
      return Array.isArray(error.data.message)
        ? error.data.message.join(", ")
        : String(error.data.message);
    }
  }
  return fallback;
};

const useCategoryMutations = () => {
  const { toast } = useToast();
  const [createCategory, createState] = useCreateCategoryMutation();
  const [updateCategory, updateState] = useUpdateCategoryMutation();
  const [deleteCategory, deleteState] = useDeleteCategoryMutation();

  const handleCreate = async (data: CreateCategoryInput) => {
    try {
      const category = await createCategory(data).unwrap();
      toast({
        title: "Category created",
        description: `${category.name} is ready to use.`,
        variant: "success",
      });
      return category;
    } catch (err) {
      toast({
        title: "Could not create category",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleUpdate = async (id: string, data: UpdateCategoryInput) => {
    try {
      const category = await updateCategory({ id, data }).unwrap();
      toast({
        title: "Category updated",
        description: `${category.name} was saved.`,
        variant: "success",
      });
      return category;
    } catch (err) {
      toast({
        title: "Could not update category",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCategory(id).unwrap();
      toast({
        title: "Category deactivated",
        description: "It will no longer appear in the shop.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not deactivate category",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    isCreating: createState.isLoading,
    isUpdating: updateState.isLoading,
    isDeleting: deleteState.isLoading,
  };
};

export default useCategoryMutations;
