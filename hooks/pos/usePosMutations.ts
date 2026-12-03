import { useCreatePosSaleMutation } from "@/redux/services/pos/posApiSlice";
import type { CreatePosSaleInput } from "@/redux/services/pos/posApiSlice";
import { useToast } from "@/hooks/use-toast";
import { getApiErrorMessage, isNetworkError } from "@/lib/networkError";
import type { Order } from "@/types/order";

export type PosSaleResult =
  | { ok: true; order: Order }
  | { ok: false; kind: "network" | "conflict"; message: string };

const usePosMutations = () => {
  const { toast } = useToast();
  const [createSale, saleState] = useCreatePosSaleMutation();

  const handleCreateSale = async (
    data: CreatePosSaleInput,
    options?: { quiet?: boolean },
  ): Promise<PosSaleResult> => {
    try {
      const order = await createSale(data).unwrap();
      if (!options?.quiet) {
        toast({
          title: "Sale recorded",
          description: "Stock was deducted and a receipt is ready.",
          variant: "success",
        });
      }
      return { ok: true, order };
    } catch (err) {
      const message = getApiErrorMessage(err, "Check stock and try again.");
      if (isNetworkError(err)) {
        return { ok: false, kind: "network", message };
      }
      if (!options?.quiet) {
        toast({
          title: "Could not complete sale",
          description: message,
          variant: "error",
        });
      }
      return { ok: false, kind: "conflict", message };
    }
  };

  return {
    handleCreateSale,
    isCreatingSale: saleState.isLoading,
  };
};

export default usePosMutations;
