export type ReturnKind = "CUSTOMER" | "STORE";
export type ReturnStatus = "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";
export type ReturnReason = "DAMAGED" | "DEFECTIVE" | "WRONG_ITEM" | "OTHER";

export type GoodsReturn = {
  id: string;
  kind: ReturnKind;
  status: ReturnStatus;
  reason: ReturnReason;
  notes: string | null;
  quantity: number;
  restock: boolean;
  orderId: string | null;
  orderItemId: string | null;
  variantId: string;
  productName: string;
  variantLabel: string;
  requestedById: string;
  reviewedById: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateCustomerReturnInput = {
  orderId: string;
  orderItemId: string;
  quantity: number;
  reason?: ReturnReason;
  notes?: string;
};

export type CreateStoreReturnInput = {
  variantId: string;
  quantity: number;
  reason?: ReturnReason;
  notes?: string;
  restock?: boolean;
};

export type ReviewReturnInput = {
  decision: "APPROVED" | "REJECTED";
  restock?: boolean;
  notes?: string;
};
