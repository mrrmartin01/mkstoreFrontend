"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetOrders, useOrderMutations } from "@/hooks/orders";
import { formatDate, formatPrice } from "@/lib/format";
import {
  channelLabel,
  paymentLabel,
  statusLabel,
  type OrderStatus,
} from "@/types/order";

export default function AdminOrdersScreen() {
  const { orders, isLoading } = useGetOrders({ page: 1, limit: 50 });
  const { handleUpdateStatus, isUpdatingStatus } = useOrderMutations();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Orders
        </h1>
        <p className="mt-1 text-muted-foreground">
          Fulfilment is separate from payment. Paystack must verify a charge
          before an order is marked paid.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Order</th>
              <th className="p-3.5 font-medium">Channel</th>
              <th className="p-3.5 font-medium">Customer</th>
              <th className="p-3.5 font-medium">Total</th>
              <th className="p-3.5 font-medium">Placed</th>
              <th className="p-3.5 font-medium">Payment</th>
              <th className="p-3.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-muted-foreground">
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const options = [
                  order.status,
                  ...order.allowedNextStatuses.filter(
                    (status) => status !== order.status,
                  ),
                ];
                return (
                  <tr key={order.id} className="border-b last:border-0">
                    <td className="p-3.5">
                      <Link
                        href={`/orders/${order.id}`}
                        className="font-mono text-xs text-link hover:underline"
                      >
                        {order.id.slice(0, 10)}…
                      </Link>
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline">{channelLabel(order.channel)}</Badge>
                    </td>
                    <td className="p-3.5">
                      <div>{order.shippingName}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.shippingCity}
                      </div>
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline">
                        {paymentLabel(order.paymentStatus)}
                      </Badge>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">
                          {statusLabel(order.status)}
                        </Badge>
                        <select
                          className="h-8 rounded-full border bg-background px-3 text-xs"
                          value={order.status}
                          disabled={
                            isUpdatingStatus ||
                            order.allowedNextStatuses.length === 0
                          }
                          aria-label={`Update status for order ${order.id.slice(0, 8)}`}
                          onChange={(e) =>
                            handleUpdateStatus(
                              order.id,
                              e.target.value as OrderStatus,
                            )
                          }
                        >
                          {options.map((status) => (
                            <option key={status} value={status}>
                              {statusLabel(status)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && !isLoading && (
        <div className="text-center">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/products">Go to shop</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
