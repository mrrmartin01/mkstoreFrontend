export type NotificationType =
  | "ORDER_PLACED"
  | "ORDER_STATUS"
  | "PAYMENT"
  | "REFUND"
  | "RETURN"
  | "SYSTEM";

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string | null;
  orderId: string | null;
  readAt: string | null;
  createdAt: string;
};
