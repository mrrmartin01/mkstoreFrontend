import type { Order, OrderItem } from "@/types/order";
import { channelLabel } from "@/types/order";

export function orderItemImage(item: OrderItem): string | null {
  return item.variant.imageUrl || item.product.coverImageUrl || item.product.imageUrl;
}

export function formatOrderDay(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function orderNeedsPayment(order: Order): boolean {
  return order.paymentStatus === "UNPAID" && order.status !== "CANCELLED";
}

export function orderHeadline(order: Order): string {
  const names = order.items.map((item) => item.product.name);
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  if (names.length > 2) return `${names[0]} + ${names.length - 1} more`;
  return order.channel === "POS" ? "In-store purchase" : "Online order";
}

export function orderStory(order: Order): string {
  if (order.status === "CANCELLED") {
    return `Cancelled ${formatOrderDay(order.cancelledAt ?? order.updatedAt)}`;
  }
  if (order.paymentStatus === "REFUNDED") {
    return `Refunded ${formatOrderDay(order.refundedAt ?? order.updatedAt)}`;
  }
  if (orderNeedsPayment(order)) return "Waiting for Paystack";
  if (order.status === "DELIVERED") {
    return `Delivered ${formatOrderDay(order.updatedAt)}`;
  }
  if (order.status === "SHIPPED") return "On its way";
  if (order.status === "FULFILLED") return "Packed and ready";
  if (order.status === "CONFIRMED") return "Confirmed - we’re preparing it";
  return "Processing";
}

export function storyClass(order: Order): string {
  if (orderNeedsPayment(order)) return "text-[var(--apple-blue)]";
  if (order.status === "CANCELLED" || order.paymentStatus === "REFUNDED") {
    return "text-[#6e6e73] dark:text-[#a1a1a6]";
  }
  return "text-[#1d1d1f] dark:text-[#f5f5f7]";
}

export function orderMeta(order: Order): string {
  const parts = [channelLabel(order.channel), formatOrderDay(order.createdAt)];
  if (order.channel !== "POS" && order.shippingCity) {
    parts.push(order.shippingCity);
  }
  const count = order.items.length;
  if (count > 0) {
    parts.push(`${count} item${count === 1 ? "" : "s"}`);
  }
  return parts.join(" · ");
}
