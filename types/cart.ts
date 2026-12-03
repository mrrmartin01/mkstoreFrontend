import type { Product, ProductVariant } from "./product";

export type CartItem = {
  id: string;
  productId: string;
  variantId: string;
  quantity: number;
  lineTotal: number;
  variant: ProductVariant;
  product: Product;
};

export type Cart = {
  id: string;
  userId: string | null;
  guestToken?: string | null;
  itemCount: number;
  subtotal: number;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
};

export type AddCartItemInput = {
  variantId: string;
  quantity: number;
};

export type UpdateCartItemInput = {
  quantity: number;
};
