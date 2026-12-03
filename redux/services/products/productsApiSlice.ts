import type { ApiEnvelope } from "@/types/user";
import type {
  AddProductVariantsInput,
  AdjustStockInput,
  CreateProductInput,
  PaginatedInventory,
  PaginatedProducts,
  Product,
  ProductFacets,
  ProductsQueryParams,
  UpdateProductInput,
} from "@/types/product";
import { apiSlice } from "../apiSlice";

const compactParams = (params?: ProductsQueryParams) => {
  if (!params) return undefined;
  const entries = Object.entries(params).filter(([, value]) => {
    if (value === undefined || value === null || value === "") return false;
    return true;
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
};

export const productsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<PaginatedProducts, ProductsQueryParams | void>({
      query: (params) => ({
        url: "/products",
        params: compactParams(params ?? undefined),
      }),
      transformResponse: (response: ApiEnvelope<PaginatedProducts>) =>
        response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({
                type: "Products" as const,
                id,
              })),
              { type: "Products", id: "LIST" },
            ]
          : [{ type: "Products", id: "LIST" }],
    }),

    getProductFacets: builder.query<ProductFacets, void>({
      query: () => "/products/facets",
      transformResponse: (response: ApiEnvelope<ProductFacets>) => response.data,
      providesTags: [{ type: "Products", id: "FACETS" }],
    }),

    getInventory: builder.query<PaginatedInventory, ProductsQueryParams | void>({
      query: (params) => ({
        url: "/products/inventory",
        params: compactParams(params ?? undefined),
      }),
      transformResponse: (response: ApiEnvelope<PaginatedInventory>) =>
        response.data,
      providesTags: [{ type: "Inventory", id: "LIST" }],
    }),

    getProduct: builder.query<Product, string>({
      query: (id) => `/products/${id}`,
      transformResponse: (response: ApiEnvelope<Product>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Products", id }],
    }),

    createProduct: builder.mutation<Product, CreateProductInput>({
      query: (body) => ({
        url: "/products",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Product>) => response.data,
      invalidatesTags: [
        { type: "Products", id: "LIST" },
        { type: "Products", id: "FACETS" },
        { type: "Inventory", id: "LIST" },
      ],
    }),

    updateProduct: builder.mutation<
      Product,
      { id: string; data: UpdateProductInput }
    >({
      query: ({ id, data }) => ({
        url: `/products/${id}`,
        method: "PATCH",
        body: data,
      }),
      transformResponse: (response: ApiEnvelope<Product>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Products", id },
        { type: "Products", id: "LIST" },
        { type: "Products", id: "FACETS" },
        { type: "Inventory", id: "LIST" },
      ],
    }),

    addProductVariants: builder.mutation<Product, AddProductVariantsInput>({
      query: ({ productId, variants }) => ({
        url: `/products/${productId}/variants`,
        method: "POST",
        body: { variants },
      }),
      transformResponse: (response: ApiEnvelope<Product>) => response.data,
      invalidatesTags: (result) => [
        { type: "Products", id: "LIST" },
        { type: "Products", id: "FACETS" },
        { type: "Inventory", id: "LIST" },
        ...(result ? [{ type: "Products" as const, id: result.id }] : []),
      ],
    }),

    adjustStock: builder.mutation<Product, AdjustStockInput>({
      query: ({ variantId, ...body }) => ({
        url: `/products/variants/${variantId}/stock`,
        method: "PATCH",
        body,
      }),
      transformResponse: (response: ApiEnvelope<Product>) => response.data,
      invalidatesTags: (result) => [
        { type: "Products", id: "LIST" },
        { type: "Inventory", id: "LIST" },
        ...(result ? [{ type: "Products" as const, id: result.id }] : []),
      ],
    }),

    deleteProduct: builder.mutation<void, string>({
      query: (id) => ({
        url: `/products/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Products", id },
        { type: "Products", id: "LIST" },
        { type: "Products", id: "FACETS" },
        { type: "Inventory", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductFacetsQuery,
  useGetInventoryQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useAddProductVariantsMutation,
  useUpdateProductMutation,
  useAdjustStockMutation,
  useDeleteProductMutation,
} = productsApiSlice;
