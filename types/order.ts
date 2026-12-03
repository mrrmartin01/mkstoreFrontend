import type { Product, ProductVariant, PaginationMeta } from "./product";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "FULFILLED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";

export type OrderEventType =
  | "STATUS_CHANGE"
  | "CANCELLED"
  | "REFUND_RECORDED"
  | "PAYMENT_INITIALIZED"
  | "PAYMENT_SUCCEEDED"
  | "PAYMENT_FAILED";

export type PaymentAttemptStatus =
  | "PENDING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED";

export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["FULFILLED", "CANCELLED"],
  FULFILLED: ["SHIPPED", "DELIVERED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const statusLabel = (status: OrderStatus) => {
  switch (status) {
    case "PENDING":
      return "Pending";
    case "CONFIRMED":
      return "Confirmed";
    case "FULFILLED":
      return "Fulfilled";
    case "SHIPPED":
      return "Shipped";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
};

export const channelLabel = (channel: OrderChannel) =>
  channel === "POS" ? "In-store" : "Online";

export const paymentLabel = (status: PaymentStatus) => {
  switch (status) {
    case "UNPAID":
      return "Unpaid";
    case "PAID":
      return "Paid";
    case "REFUNDED":
      return "Refund recorded";
    default:
      return status;
  }
};

export type OrderItem = {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  color: string | null;
  size: string | null;
  product: Product;
  variant: ProductVariant;
};

export type OrderEvent = {
  id: string;
  type: OrderEventType;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus | null;
  note: string | null;
  createdAt: string;
};

export type OrderChannel = "ONLINE" | "POS";

export type PaymentProvider = "PAYSTACK" | "CASH" | "CARD";

export type PaymentAttempt = {
  id: string;
  orderId: string;
  provider: PaymentProvider;
  reference: string;
  authorizationUrl: string | null;
  amount: number;
  currency: string;
  status: PaymentAttemptStatus;
  channel: string | null;
  createdAt: string;
  paidAt: string | null;
};

export type Order = {
  id: string;
  userId: string;
  cashierUserId: string | null;
  channel: OrderChannel;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  stockHeld: boolean;
  subtotal: number;
  deliveryFee: number;
  taxAmount: number;
  vatAmount: number;
  discountAmount: number;
  promoCode: string | null;
  clientSaleId: string | null;
  totalAmount: number;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPhone: string | null;
  cancelledAt: string | null;
  refundedAt: string | null;
  createdAt: string;
  updatedAt: string;
  allowedNextStatuses: OrderStatus[];
  items: OrderItem[];
  events: OrderEvent[];
  payments: PaymentAttempt[];
};

export type InitializePaymentResult = {
  reference: string;
  authorizationUrl: string;
  accessCode: string;
  order: Order;
};

export type CreateOrderInput = {
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPhone?: string;
  promoCode?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
};

export type UpdateOrderStatusInput = {
  status: OrderStatus;
};

export type RecordRefundInput = {
  note?: string;
};

export type PaginatedOrders = {
  items: Order[];
  pagination: PaginationMeta;
};

export type OrdersQueryParams = {
  page?: number;
  limit?: number;
};
