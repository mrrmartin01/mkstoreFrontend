"use client";

import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useGetProducts, useProductMutations } from "@/hooks/products";
import { useGetCategories } from "@/hooks/categories";
import ImageField from "@/components/store/ImageField";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";

const variantSchema = z.object({
  id: z.string().optional(),
  color: z.string().max(80).optional(),
  size: z.string().max(40).optional(),
  sku: z.string().min(1, "SKU is required").max(80),
  price: z.number().min(0),
  stock: z.number().int().min(0),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

const productSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  categoryId: z.string().min(1, "Category is required"),
  isActive: z.boolean().optional(),
  variants: z.array(variantSchema).min(1, "Add at least one variant"),
});

type ProductFormValues = z.infer<typeof productSchema>;

const emptyVariant = {
  color: "",
  size: "",
  sku: "",
  price: 0,
  stock: 0,
  imageUrl: "",
};

export default function AdminProductsScreen() {
  const [page, setPage] = useState(1);
  const { products, pagination, isLoading } = useGetProducts({
    page,
    limit: 20,
  });
  const { handleCreate, handleUpdate, handleDelete, isCreating, isUpdating } =
    useProductMutations();
  const { categories } = useGetCategories();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      imageUrl: "",
      categoryId: "",
      isActive: true,
      variants: [{ ...emptyVariant }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({
      name: "",
      description: "",
      imageUrl: "",
      categoryId: categories[0]?.id ?? "",
      isActive: true,
      variants: [{ ...emptyVariant }],
    });
    setOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    form.reset({
      name: product.name,
      description: product.description ?? "",
      imageUrl: product.imageUrl ?? "",
      categoryId: product.categoryId,
      isActive: product.isActive,
      variants:
        product.variants?.length > 0
          ? product.variants.map((v) => ({
              id: v.id,
              color: v.color ?? "",
              size: v.size ?? "",
              sku: v.sku ?? "",
              price: v.price,
              stock: v.stock,
              imageUrl: v.imageUrl ?? "",
            }))
          : [{ ...emptyVariant }],
    });
    setOpen(true);
  };

  const onSubmit = async (values: ProductFormValues) => {
    const payload = {
      name: values.name,
      description: values.description || undefined,
      imageUrl: values.imageUrl || undefined,
      categoryId: values.categoryId,
      isActive: values.isActive,
      variants: values.variants.map((v) => ({
        id: v.id || undefined,
        color: v.color || undefined,
        size: v.size || undefined,
        sku: v.sku,
        price: v.price,
        stock: v.stock,
        imageUrl: v.imageUrl || undefined,
      })),
    };

    const result = editing
      ? await handleUpdate(editing.id, payload)
      : await handleCreate(payload);

    if (result) {
      setOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
          <p className="mt-1 text-muted-foreground">
            Manage catalogue items and stock. Add colours and sizes on{" "}
            <Link
              href="/admin/variants"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Variants
            </Link>
            .
          </p>
        </div>
        <Button onClick={openCreate} className="rounded-full">
          <Plus className="mr-2 size-4" aria-hidden />
          New product
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Name</th>
              <th className="p-3.5 font-medium">From</th>
              <th className="p-3.5 font-medium">Variants</th>
              <th className="p-3.5 font-medium">Stock</th>
              <th className="p-3.5 font-medium">Status</th>
              <th className="p-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-muted-foreground">
                  No products yet.
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="border-b last:border-0">
                  <td className="p-3.5 font-medium">
                    {product.name}
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {product.category?.name}
                    </span>
                  </td>
                  <td className="p-3.5 tabular-nums">
                    {formatPrice(product.price)}
                  </td>
                  <td className="p-3.5 tabular-nums">
                    {product.variants?.length ?? 0}
                  </td>
                  <td className="p-3.5">
                    <span className="tabular-nums">{product.stock}</span>
                    {product.isLowStock && (
                      <Badge className="ml-2 bg-brand text-brand-foreground">
                        Low
                      </Badge>
                    )}
                  </td>
                  <td className="p-3.5">
                    <Badge variant={product.isActive ? "secondary" : "outline"}>
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-full"
                        aria-label={`Edit ${product.name}`}
                        onClick={() => openEdit(product)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-full"
                        aria-label={`Delete ${product.name}`}
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            disabled={!pagination.hasPreviousPage}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit product" : "New product"}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        {...field}
                      >
                        <option value="" disabled>
                          Select category
                        </option>
                        {categories
                          .filter(
                            (category) =>
                              !["uncategorised", "uncategorized"].includes(
                                category.name.trim().toLowerCase(),
                              ),
                          )
                          .map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageField
                        label="Cover image"
                        value={field.value ?? ""}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        name={field.name}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Variants</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => append({ ...emptyVariant })}
                  >
                    <Plus className="mr-1 size-3.5" />
                    Add variant
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="space-y-3 rounded-2xl border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground">
                        Variant {index + 1}
                      </p>
                      {fields.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                      <FormField
                        control={form.control}
                        name={`variants.${index}.color`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>Color</FormLabel>
                            <FormControl>
                              <Input placeholder="Black" {...f} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`variants.${index}.size`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>Size</FormLabel>
                            <FormControl>
                              <Input placeholder="M" {...f} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`variants.${index}.sku`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>SKU</FormLabel>
                            <FormControl>
                              <Input placeholder="SKU-001" {...f} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`variants.${index}.price`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>Price</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                value={f.value}
                                onChange={(e) =>
                                  f.onChange(Number(e.target.value))
                                }
                                onBlur={f.onBlur}
                                name={f.name}
                                ref={f.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`variants.${index}.stock`}
                        render={({ field: f }) => (
                          <FormItem>
                            <FormLabel>Stock</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                value={f.value}
                                onChange={(e) =>
                                  f.onChange(Number(e.target.value))
                                }
                                onBlur={f.onBlur}
                                name={f.name}
                                ref={f.ref}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name={`variants.${index}.imageUrl`}
                        render={({ field: f }) => (
                          <FormItem className="col-span-2 md:col-span-3">
                            <FormControl>
                              <ImageField
                                label="Variant image"
                                value={f.value ?? ""}
                                onChange={f.onChange}
                                onBlur={f.onBlur}
                                name={f.name}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ))}
                {form.formState.errors.variants?.root && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.variants.root.message}
                  </p>
                )}
                {typeof form.formState.errors.variants?.message === "string" && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.variants.message}
                  </p>
                )}
              </div>

              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value ?? true}
                        onChange={(e) => field.onChange(e.target.checked)}
                        className="size-4"
                      />
                    </FormControl>
                    <FormLabel>Active</FormLabel>
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full"
                disabled={isCreating || isUpdating}
              >
                {editing ? "Save changes" : "Create product"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
