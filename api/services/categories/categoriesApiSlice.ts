import type { ApiEnvelope } from "@/types/user";
import type {
  CreateCategoryInput,
  ProductCategory,
  UpdateCategoryInput,
} from "@/types/category";
import { apiSlice } from "../apiSlice";

export const categoriesApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<ProductCategory[], void>({
      query: () => "/categories",
      transformResponse: (response: ApiEnvelope<ProductCategory[]>) =>
        response.data,
      providesTags: [{ type: "Categories", id: "LIST" }],
    }),

    createCategory: builder.mutation<ProductCategory, CreateCategoryInput>({
      query: (body) => ({
        url: "/categories",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiEnvelope<ProductCategory>) =>
        response.data,
      invalidatesTags: [
        { type: "Categories", id: "LIST" },
        { type: "Products", id: "LIST" },
      ],
    }),

    updateCategory: builder.mutation<
      ProductCategory,
      { id: string; data: UpdateCategoryInput }
    >({
      query: ({ id, data }) => ({
        url: `/categories/${id}`,
        method: "PATCH",
        body: data,
      }),
      transformResponse: (response: ApiEnvelope<ProductCategory>) =>
        response.data,
      invalidatesTags: [
        { type: "Categories", id: "LIST" },
        { type: "Products", id: "LIST" },
      ],
    }),

    deleteCategory: builder.mutation<void, string>({
      query: (id) => ({
        url: `/categories/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        { type: "Categories", id: "LIST" },
        { type: "Products", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApiSlice;
