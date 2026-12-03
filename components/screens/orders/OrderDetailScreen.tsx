"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/redux/reduxHook";
import { useGetOrder, useOrderMutations } from "@/hooks/orders";
import { useCreateCustomerReturnMutation } from "@/redux/services/returns/returnsApiSlice";
import { useToast } from "@/hooks/use-toast";
import { formatDate, formatPrice } from "@/lib/format";
import {
  statusLabel,
  type OrderStatus,
} from "@/types/order";
import { canManageOrders, canRecordRefund } from "@/types/user";
import {
  orderHeadline,
  orderItemImage,
  orderMeta,
  orderStory,
  storyClass,
} from "@/lib/orderUi";
import { cn } from "@/lib/utils";

export default function OrderDetailScreen({ id }: { id: string }) {
  const { order, isLoading, isError, refetch } = useGetOrder(id);
  const user = useAppSelector((s) => s.auth.user);
  const { toast } = useToast();
  const [returningItemId, setReturningItemId] = useState<string | null>(null);
  const [createReturn, returnState] = useCreateCustomerReturnMutation();
  const {
    handleUpdateStatus,
    handleCancel,
    handleRecordRefund,
    handlePay,
    handleVerifyPayment,
    isUpdatingStatus,
    isCancelling,
    isRecordingRefund,
    isStartingPayment,
    isVerifyingPayment,
  } = useOrderMutations();
  const verifiedRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");
    if (!reference || verifiedRef.current === reference) return;
    verifiedRef.current = reference;
    void handleVerifyPayment(reference).then((result) => {
      if (result) {
        const url = new URL(window.location.href);
        url.searchParams.delete("reference");
        url.searchParams.delete("trxref");
        window.history.replaceState({}, "", url.pathname);
        void refetch();
      }
    });
  }, [handleVerifyPayment, refetch]);

  if (isLoading) {
    return (
      <div className="maxContainer space-y-6 py-16">
        <div className="h-10 w-48 animate-pulse rounded bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
        <div className="h-16 w-80 animate-pulse rounded bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
        <div className="h-40 animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="maxContainer space-y-4 py-20 text-center">
        <p className="text-[21px] text-[#6e6e73]">This order isn’t here.</p>
        <Link href="/orders" className="text-link hover:underline">
          Back to orders ›
        </Link>
      </div>
    );
  }

  const staff = canManageOrders(user?.role);
  const owner = user?.id === order.userId;
  const canCustomerCancel =
    owner &&
    !staff &&
    order.status === "PENDING" &&
    order.paymentStatus === "UNPAID";
  const canStaffCancel = staff && order.allowedNextStatuses.includes("CANCELLED");
  const canRefund =
    canRecordRefund(user?.role) && order.paymentStatus === "PAID";
  const canPay =
    (owner || staff) &&
    order.paymentStatus === "UNPAID" &&
    order.status !== "CANCELLED";
  const statusOptions = [
    order.status,
    ...order.allowedNextStatuses.filter((status) => status !== order.status),
  ];
  const busy =
    isUpdatingStatus ||
    isCancelling ||
    isRecordingRefund ||
    isStartingPayment ||
    isVerifyingPayment;
  const canRequestReturn =
    !staff &&
    order.paymentStatus === "PAID" &&
    order.status !== "CANCELLED" &&
    order.channel !== "POS";

  const requestDamagedReturn = async (orderItemId: string, quantity: number) => {
    setReturningItemId(orderItemId);
    try {
      await createReturn({
        orderId: order.id,
        orderItemId,
        quantity,
        reason: "DAMAGED",
        notes: "Customer reported damaged goods",
      }).unwrap();
      toast({
        title: "Return requested",
        description: "We'll notify you when staff reviews it.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Could not request return",
        description: "You may have already returned this quantity.",
        variant: "error",
      });
    } finally {
      setReturningItemId(null);
    }
  };

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-14 dark:border-white/5 md:py-20">
        <div className="maxContainer">
          <Link
            href={staff ? "/admin/orders" : "/orders"}
            className="text-[14px] text-link hover:underline"
          >
            ‹ Orders
          </Link>
          <p className={cn("mt-8 text-[19px] font-medium md:text-[21px]", storyClass(order))}>
            {orderStory(order)}
          </p>
          <h1 className="mt-2 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[56px]">
            {orderHeadline(order)}
          </h1>
          <p className="mt-4 text-[15px] text-[#6e6e73]">{orderMeta(order)}</p>
          {canPay && (
            <div className="mt-8">
              <Button
                type="button"
                variant="apple"
                size="lg"
                className="h-12 px-8"
                disabled={busy}
                onClick={() => handlePay(order.id)}
              >
                {isStartingPayment ? "Opening Paystack…" : "Pay with Paystack"}
              </Button>
              <p className="mt-3 max-w-md text-[13px] text-[#6e6e73]">
                Stock stays held until Paystack confirms, or the order is cancelled.
              </p>
            </div>
          )}
          {order.paymentStatus === "PAID" && (
            <p className="mt-5 max-w-md text-[14px] text-[#6e6e73]">
              Paystack verified this payment. Fulfilment is handled separately.
            </p>
          )}
        </div>
      </section>

      <div className="maxContainer grid gap-16 py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] md:py-20">
        <section>
          {order.items.length === 0 ? (
            <p className="text-[17px] text-[#6e6e73]">No items on this order.</p>
          ) : (
            <ul className="divide-y divide-black/[0.08] dark:divide-white/10">
              {order.items.map((item) => {
                const image = orderItemImage(item);
                const option = [item.color, item.size].filter(Boolean).join(" / ");
                return (
                  <li key={item.id} className="flex gap-6 py-8 first:pt-0">
                    <Link
                      href={`/products/${item.productId}`}
                      className="size-[112px] shrink-0 overflow-hidden rounded-[24px] bg-[#f5f5f7] dark:bg-[#1d1d1f] md:size-[132px]"
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-[21px] font-semibold tracking-tight hover:text-link"
                      >
                        {item.product.name}
                      </Link>
                      {option && (
                        <p className="mt-1 text-[14px] text-[#6e6e73]">{option}</p>
                      )}
                      <p className="mt-2 text-[14px] text-[#6e6e73]">
                        {formatPrice(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex flex-col items-end justify-center gap-2">
                      <p className="text-[17px] font-medium tabular-nums">
                        {formatPrice(item.lineTotal)}
                      </p>
                      {canRequestReturn ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="rounded-full"
                          disabled={
                            returnState.isLoading &&
                            returningItemId === item.id
                          }
                          onClick={() =>
                            void requestDamagedReturn(item.id, item.quantity)
                          }
                        >
                          {returningItemId === item.id
                            ? "Requesting…"
                            : "Return damaged"}
                        </Button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside className="space-y-12 md:pt-1">
          <section>
            <h2 className="text-[21px] font-semibold tracking-tight">
              Receipt
            </h2>
            <dl className="mt-5 space-y-3 text-[15px]">
              <div className="flex justify-between text-[#6e6e73]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#6e6e73]">
                  <dt>
                    Discount
                    {order.promoCode ? ` (${order.promoCode})` : ""}
                  </dt>
                  <dd className="tabular-nums">
                    −{formatPrice(order.discountAmount)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between text-[#6e6e73]">
                <dt>Delivery</dt>
                <dd className="tabular-nums">
                  {formatPrice(order.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between text-[#6e6e73]">
                <dt>Tax</dt>
                <dd className="tabular-nums">{formatPrice(order.taxAmount)}</dd>
              </div>
              <div className="flex justify-between text-[#6e6e73]">
                <dt>VAT</dt>
                <dd className="tabular-nums">
                  {formatPrice(order.vatAmount ?? 0)}
                </dd>
              </div>
              <div className="flex justify-between text-[21px] font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPrice(order.totalAmount)}</dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="text-[21px] font-semibold tracking-tight">
              {order.channel === "POS" ? "Collected in store" : "Deliver to"}
            </h2>
            <p className="mt-4 text-[17px]">{order.shippingName}</p>
            <p className="mt-1 text-[15px] text-[#6e6e73]">{order.shippingAddress}</p>
            <p className="text-[15px] text-[#6e6e73]">{order.shippingCity}</p>
            {order.shippingPhone && (
              <p className="text-[15px] text-[#6e6e73]">{order.shippingPhone}</p>
            )}
          </section>

          {(canCustomerCancel || canStaffCancel || canRefund || staff) && (
            <section className="space-y-3">
              {staff && (
                <select
                  className="h-11 w-full rounded-full border bg-background px-4 text-sm"
                  value={order.status}
                  disabled={busy || order.allowedNextStatuses.length === 0}
                  aria-label="Update order status"
                  onChange={(e) =>
                    handleUpdateStatus(order.id, e.target.value as OrderStatus)
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
                </select>
              )}
              {(canCustomerCancel || canStaffCancel) && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={busy}
                  onClick={() => handleCancel(order.id)}
                >
                  {isCancelling ? "Cancelling…" : "Cancel order"}
                </Button>
              )}
              {canRefund && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={busy}
                  onClick={() => handleRecordRefund(order.id)}
                >
                  {isRecordingRefund ? "Recording…" : "Record refund"}
                </Button>
              )}
              {staff && order.paymentStatus === "UNPAID" && (
                <p className="text-[13px] text-[#6e6e73]">
                  Cancel unpaid orders instead of recording a refund.
                </p>
              )}
            </section>
          )}

          {order.payments.length > 0 && (
            <section>
              <h2 className="text-[21px] font-semibold tracking-tight">Payments</h2>
              <ul className="mt-4 space-y-4">
                {order.payments.map((payment) => (
                  <li key={payment.id}>
                    <p className="text-[15px]">
                      {payment.status} · {formatPrice(payment.amount)}
                      {payment.channel ? ` · ${payment.channel}` : ""}
                    </p>
                    <p className="mt-0.5 font-mono text-[12px] text-[#86868b]">
                      {payment.reference}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {order.events.length > 0 && (
            <section>
              <h2 className="text-[21px] font-semibold tracking-tight">History</h2>
              <ol className="mt-4 space-y-4">
                {order.events.map((event) => (
                  <li key={event.id}>
                    <p className="text-[15px] font-medium">
                      {event.toStatus && event.type === "STATUS_CHANGE"
                        ? statusLabel(event.toStatus)
                        : event.type.replace(/_/g, " ")}
                    </p>
                    <p className="text-[13px] text-[#6e6e73]">
                      {formatDate(event.createdAt)}
                      {event.note ? ` · ${event.note}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
