import {
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useAdjustStockMutation,
} from "@/redux/services/products/productsApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type {
  AdjustStockInput,
  CreateProductInput,
  UpdateProductInput,
} from "@/types/product";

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

const useProductMutations = () => {
  const { toast } = useToast();
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();
  const [deleteProduct, deleteState] = useDeleteProductMutation();
  const [adjustStock, adjustState] = useAdjustStockMutation();

  const handleCreate = async (data: CreateProductInput) => {
    try {
      const product = await createProduct(data).unwrap();
      toast({
        title: "Product created",
        description: `${product.name} is now in the catalog.`,
        variant: "success",
      });
      return product;
    } catch (err) {
      toast({
        title: "Could not create product",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleUpdate = async (id: string, data: UpdateProductInput) => {
    try {
      const product = await updateProduct({ id, data }).unwrap();
      toast({
        title: "Product updated",
        description: `${product.name} was saved.`,
        variant: "success",
      });
      return product;
    } catch (err) {
      toast({
        title: "Could not update product",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProduct(id).unwrap();
      toast({
        title: "Product removed",
        description: "The product was soft-deleted.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not delete product",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  const handleAdjustStock = async (data: AdjustStockInput) => {
    try {
      const product = await adjustStock(data).unwrap();
      toast({
        title: "Stock updated",
        description: `${product.name} stock was saved.`,
        variant: "success",
      });
      return product;
    } catch (err) {
      toast({
        title: "Could not update stock",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleAdjustStock,
    isCreating: createState.isLoading,
    isUpdating: updateState.isLoading,
    isDeleting: deleteState.isLoading,
    isAdjusting: adjustState.isLoading,
  };
};

export default useProductMutations;
