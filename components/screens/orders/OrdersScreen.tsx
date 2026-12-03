"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { useGetOrders, useOrderMutations } from "@/hooks/orders";
import { formatPrice } from "@/lib/format";
import type { Order } from "@/types/order";
import {
  orderHeadline,
  orderItemImage,
  orderMeta,
  orderNeedsPayment,
  orderStory,
  storyClass,
} from "@/lib/orderUi";
import { cn } from "@/lib/utils";

type FilterId = "all" | "unpaid" | "active" | "done" | "cancelled";

const filters: Array<{ id: FilterId; label: string }> = [
  { id: "all", label: "All" },
  { id: "unpaid", label: "Unpaid" },
  { id: "active", label: "On the way" },
  { id: "done", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

function matchesFilter(order: Order, filter: FilterId): boolean {
  switch (filter) {
    case "unpaid":
      return orderNeedsPayment(order);
    case "active":
      return (
        order.paymentStatus === "PAID" &&
        (order.status === "CONFIRMED" ||
          order.status === "FULFILLED" ||
          order.status === "SHIPPED")
      );
    case "done":
      return order.status === "DELIVERED";
    case "cancelled":
      return order.status === "CANCELLED";
    default:
      return true;
  }
}

function OrderPhotos({ order }: { order: Order }) {
  const thumbs = order.items.slice(0, 3);
  const tiles = thumbs.length > 0 ? thumbs : [null];

  return (
    <div className="flex gap-3">
      {tiles.map((item, index) => {
        const image = item ? orderItemImage(item) : null;
        const name = item?.product.name ?? orderHeadline(order);
        return (
          <div
            key={item?.id ?? `empty-${index}`}
            className="size-[132px] shrink-0 overflow-hidden rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f] md:size-[160px]"
          >
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt={name} className="h-full w-full object-cover" />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

function OrderRow({
  order,
  index,
  onPay,
  paying,
}: {
  order: Order;
  index: number;
  onPay: (id: string) => void;
  paying: boolean;
}) {
  const unpaid = orderNeedsPayment(order);

  return (
    <motion.li
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="border-b border-black/[0.08] py-12 first:pt-0 last:border-0 dark:border-white/10"
    >
      <div className="grid items-start gap-8 md:grid-cols-[auto_1fr_auto] md:gap-12">
        <Link href={`/orders/${order.id}`} className="justify-self-start">
          <OrderPhotos order={order} />
        </Link>

        <div className="min-w-0">
          <p className={cn("text-[17px] font-medium", storyClass(order))}>
            {orderStory(order)}
          </p>
          <Link
            href={`/orders/${order.id}`}
            className="mt-2 block text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] hover:text-link md:text-[32px]"
          >
            {orderHeadline(order)}
          </Link>
          <p className="mt-3 text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">
            {orderMeta(order)}
          </p>
        </div>

        <div className="flex flex-col items-start gap-4 md:items-end">
          <p className="text-[24px] font-semibold tabular-nums tracking-tight">
            {formatPrice(order.totalAmount)}
          </p>
          {unpaid ? (
            <Button
              type="button"
              variant="apple"
              size="lg"
              className="h-11 px-7"
              disabled={paying}
              onClick={() => onPay(order.id)}
            >
              {paying ? "Opening Paystack…" : "Pay with Paystack"}
            </Button>
          ) : (
            <Link
              href={`/orders/${order.id}`}
              className="text-[17px] text-link hover:underline"
            >
              View order ›
            </Link>
          )}
        </div>
      </div>
    </motion.li>
  );
}

export default function OrdersScreen() {
  const { orders, isLoading } = useGetOrders({ page: 1, limit: 40 });
  const { handlePay, isStartingPayment } = useOrderMutations();
  const [filter, setFilter] = useState<FilterId>("all");
  const [payingId, setPayingId] = useState<string | null>(null);

  const visible = useMemo(
    () => orders.filter((order) => matchesFilter(order, filter)),
    [orders, filter],
  );
  const unpaidCount = orders.filter(orderNeedsPayment).length;
  const showFilters = orders.length > 1;

  const subtitle = isLoading
    ? "Loading your purchases."
    : orders.length === 0
      ? "Nothing here yet."
      : unpaidCount > 0
        ? `${orders.length} order${orders.length === 1 ? "" : "s"}. ${unpaidCount} waiting for Paystack.`
        : `${orders.length} order${orders.length === 1 ? "" : "s"}.`;

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-16 text-center dark:border-white/5 md:py-24">
        <h1 className="text-[48px] font-semibold tracking-[-0.035em] md:text-[64px]">
          Orders.
        </h1>
        <p className="mt-3 text-[19px] text-[#6e6e73] dark:text-[#a1a1a6] md:text-[21px]">
          {subtitle}
        </p>
      </section>

      <div className="maxContainer py-12 md:py-20">
        {isLoading ? (
          <div className="space-y-12">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex gap-8">
                <div className="size-[160px] animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
                <div className="flex-1 space-y-3 pt-4">
                  <div className="h-5 w-40 animate-pulse rounded bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
                  <div className="h-9 w-64 animate-pulse rounded bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
                </div>
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-[21px] text-[#6e6e73]">Your bag has never checked out.</p>
            <Link
              href="/products"
              className="mt-6 inline-block text-[17px] text-link hover:underline"
            >
              Start shopping ›
            </Link>
          </div>
        ) : (
          <>
            {showFilters && (
              <div
                className="mb-12 flex flex-wrap justify-center gap-x-8 gap-y-3"
                role="tablist"
                aria-label="Filter orders"
              >
                {filters.map((item) => {
                  const count = orders.filter((order) =>
                    matchesFilter(order, item.id),
                  ).length;
                  if (item.id !== "all" && count === 0) return null;
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item.id)}
                      className={cn(
                        "border-b-2 pb-1 text-[17px] transition",
                        active
                          ? "border-foreground text-foreground"
                          : "border-transparent text-[#6e6e73] hover:text-foreground",
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            )}

            {visible.length === 0 ? (
              <p className="py-16 text-center text-[17px] text-[#6e6e73]">
                Nothing in this view.
              </p>
            ) : (
              <ul>
                {visible.map((order, index) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    index={index}
                    paying={payingId === order.id && isStartingPayment}
                    onPay={(id) => {
                      setPayingId(id);
                      void handlePay(id);
                    }}
                  />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
