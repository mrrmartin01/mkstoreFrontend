import type { ProductCategory } from "./category";

export type ProductVariant = {
  id: string;
  productId: string;
  color: string | null;
  size: string | null;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
  isLowStock: boolean;
  isOutOfStock: boolean;
  label: string;
  createdAt: string;
  updatedAt: string;
};

export type Product = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  coverImageUrl: string | null;
  categoryId: string;
  category: ProductCategory;
  /** Lowest active variant price */
  price: number;
  compareAtPrice: number | null;
  isOnSale: boolean;
  /** Total active variant stock */
  stock: number;
  isActive: boolean;
  isLowStock: boolean;
  isOutOfStock: boolean;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
};

export type ProductVariantInput = {
  id?: string;
  color?: string;
  size?: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  stock?: number;
  imageUrl?: string;
  isActive?: boolean;
};

export type CreateProductInput = {
  name: string;
  description?: string;
  imageUrl?: string;
  categoryId: string;
  isActive?: boolean;
  variants: ProductVariantInput[];
};

export type UpdateProductInput = Partial<CreateProductInput>;

export type AddProductVariantsInput = {
  productId: string;
  variants: ProductVariantInput[];
};

export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type PaginatedProducts = {
  items: Product[];
  pagination: PaginationMeta;
};

export type ProductsQueryParams = {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  lowStock?: boolean;
  sort?: "newest" | "popular";
  onSale?: boolean;
};

export type ProductFacets = {
  sizes: string[];
  colors: string[];
  minPrice: number;
  maxPrice: number;
  lowStockThreshold: number;
};

export type InventoryItem = {
  variantId: string;
  productId: string;
  productName: string;
  categoryName: string;
  sku: string;
  color: string | null;
  size: string | null;
  price: number;
  stock: number;
  isActive: boolean;
  isLowStock: boolean;
  isOutOfStock: boolean;
};

export type PaginatedInventory = {
  items: InventoryItem[];
  pagination: PaginationMeta;
};

export type AdjustStockInput = {
  variantId: string;
  delta?: number;
  quantity?: number;
};
