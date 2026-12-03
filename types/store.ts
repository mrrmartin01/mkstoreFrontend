export type StoreSettings = {
  id: string;
  deliveryFee: number;
  taxPercent: number;
  vatPercent: number;
  updatedAt: string;
};

export type PromoType = "PERCENT" | "FIXED";
export type PromoStatus = "PENDING" | "APPROVED" | "REJECTED";

export type Promotion = {
  id: string;
  code: string;
  type: PromoType;
  value: number;
  status: PromoStatus;
  proposedById: string;
  approvedById: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreatePromotionInput = {
  code: string;
  type: PromoType;
  value: number;
};

export type WishlistItem = {
  id: string;
  productId: string;
  createdAt: string;
  product: import("./product").Product;
};

export type Review = {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  body: string | null;
  isPublished: boolean;
  authorName: string;
  createdAt: string;
};

export type PosCatalogueItem = {
  id: string;
  productId: string;
  name: string;
  sku: string;
  color: string | null;
  size: string | null;
  price: number;
  stock: number;
  imageUrl: string | null;
};
