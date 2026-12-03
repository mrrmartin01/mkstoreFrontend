import {
  useCreateOrderMutation,
  useUpdateOrderStatusMutation,
  useCancelOrderMutation,
  useRecordRefundMutation,
  useInitializePaymentMutation,
  useVerifyPaymentMutation,
} from "@/redux/services/orders/ordersApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { CreateOrderInput, OrderStatus } from "@/types/order";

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

const useOrderMutations = () => {
  const { toast } = useToast();
  const [createOrder, createState] = useCreateOrderMutation();
  const [updateStatus, updateState] = useUpdateOrderStatusMutation();
  const [cancelOrder, cancelState] = useCancelOrderMutation();
  const [recordRefund, refundState] = useRecordRefundMutation();
  const [initializePayment, payState] = useInitializePaymentMutation();
  const [verifyPayment, verifyState] = useVerifyPaymentMutation();

  const handleCheckout = async (data: CreateOrderInput) => {
    try {
      const order = await createOrder(data).unwrap();
      toast({
        title: "Order placed",
        description: "Continue with Paystack to pay by card or mobile money.",
        variant: "success",
      });
      return order;
    } catch (err) {
      toast({
        title: "Checkout failed",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleUpdateStatus = async (id: string, status: OrderStatus) => {
    try {
      const order = await updateStatus({ id, data: { status } }).unwrap();
      toast({
        title: "Status updated",
        description: `Order is now ${status}.`,
        variant: "success",
      });
      return order;
    } catch (err) {
      toast({
        title: "Could not update status",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const order = await cancelOrder(id).unwrap();
      toast({
        title: "Order cancelled",
        description: "The original order record was kept and held stock was restored.",
        variant: "success",
      });
      return order;
    } catch (err) {
      toast({
        title: "Could not cancel order",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handleRecordRefund = async (id: string, note?: string) => {
    try {
      const order = await recordRefund({ id, data: note ? { note } : {} }).unwrap();
      toast({
        title: "Refund recorded",
        description: "Paystack refunds are sent to the provider. POS cash/card stays a store record.",
        variant: "success",
      });
      return order;
    } catch (err) {
      toast({
        title: "Could not record refund",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  const handlePay = async (id: string) => {
    try {
      const result = await initializePayment(id).unwrap();
      window.location.assign(result.authorizationUrl);
      return result;
    } catch (err) {
      toast({
        title: "Could not start Paystack",
        description: getErrorMessage(err, "Payment is not available yet."),
        variant: "error",
      });
      return null;
    }
  };

  const handleVerifyPayment = async (reference: string) => {
    try {
      const order = await verifyPayment(reference).unwrap();
      if (order.paymentStatus === "PAID") {
        toast({
          title: "Payment confirmed",
          description: "Paystack verified this payment. The order is now paid.",
          variant: "success",
        });
      } else {
        toast({
          title: "Payment not confirmed",
          description: "Paystack did not mark this attempt as successful.",
          variant: "error",
        });
      }
      return order;
    } catch (err) {
      toast({
        title: "Could not verify payment",
        description: getErrorMessage(err, "Please try again."),
        variant: "error",
      });
      return null;
    }
  };

  return {
    handleCheckout,
    handleUpdateStatus,
    handleCancel,
    handleRecordRefund,
    handlePay,
    handleVerifyPayment,
    isCheckingOut: createState.isLoading,
    isUpdatingStatus: updateState.isLoading,
    isCancelling: cancelState.isLoading,
    isRecordingRefund: refundState.isLoading,
    isStartingPayment: payState.isLoading,
    isVerifyingPayment: verifyState.isLoading,
  };
};

export default useOrderMutations;
