import {
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} from "@/redux/services/cart/cartApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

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

const useCartMutations = () => {
  const { toast } = useToast();
  const [addItem, addState] = useAddCartItemMutation();
  const [updateItem, updateState] = useUpdateCartItemMutation();
  const [removeItem, removeState] = useRemoveCartItemMutation();
  const [clearCart, clearState] = useClearCartMutation();

  const handleAdd = async (variantId: string, quantity = 1) => {
    try {
      await addItem({ variantId, quantity }).unwrap();
      toast({
        title: "Added to Bag",
        description: "Item was added to your bag.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not add item",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  const handleUpdate = async (variantId: string, quantity: number) => {
    try {
      await updateItem({ variantId, data: { quantity } }).unwrap();
      return true;
    } catch (err) {
      toast({
        title: "Could not update quantity",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  const handleRemove = async (variantId: string) => {
    try {
      await removeItem(variantId).unwrap();
      toast({
        title: "Removed",
        description: "Item removed from bag.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not remove item",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  const handleClear = async () => {
    try {
      await clearCart().unwrap();
      toast({
        title: "Bag cleared",
        description: "All items were removed.",
        variant: "success",
      });
      return true;
    } catch (err) {
      toast({
        title: "Could not clear bag",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return false;
    }
  };

  return {
    handleAdd,
    handleUpdate,
    handleRemove,
    handleClear,
    isAdding: addState.isLoading,
    isUpdating: updateState.isLoading,
    isRemoving: removeState.isLoading,
    isClearing: clearState.isLoading,
  };
};

export default useCartMutations;
