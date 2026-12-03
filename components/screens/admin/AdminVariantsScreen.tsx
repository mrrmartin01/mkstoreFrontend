"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus, X } from "lucide-react";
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
import ImageField from "@/components/store/ImageField";
import {
  useGetInventory,
  useGetProduct,
  useGetProductFacets,
  useGetProducts,
  useProductMutations,
} from "@/hooks/products";
import { colorToSwatch } from "@/lib/colorSwatch";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProductVariant } from "@/types/product";

const variantFormSchema = z.object({
  productId: z.string().min(1, "Choose a product"),
  price: z.number().min(0, "Price cannot be negative"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type VariantFormValues = z.infer<typeof variantFormSchema>;

type PreviewRow = {
  key: string;
  color: string;
  size: string;
  sku: string;
  exists: boolean;
};

function optionKey(color: string, size: string) {
  return `${color.trim().toLowerCase()}|${size.trim().toLowerCase()}`;
}

function skuPart(value: string, max: number) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "")
    .slice(0, max);
}

function variantLabel(color: string, size: string) {
  return [color, size].filter(Boolean).join(" / ") || "Default";
}

function withPending(values: string[], draft: string) {
  const next = draft.trim();
  if (!next) return values;
  if (values.some((value) => value.toLowerCase() === next.toLowerCase())) return values;
  return [...values, next];
}

function buildPreview(
  productName: string,
  colors: string[],
  sizes: string[],
  existing: ProductVariant[],
  skuOverrides: Record<string, string>,
): PreviewRow[] {
  if (colors.length === 0 && sizes.length === 0) return [];

  const colorList = colors.length > 0 ? colors : [""];
  const sizeList = sizes.length > 0 ? sizes : [""];
  const existingByKey = new Map(
    existing.map((variant) => [
      optionKey(variant.color ?? "", variant.size ?? ""),
      variant.sku,
    ]),
  );
  const taken = new Set(existing.map((variant) => variant.sku.toLowerCase()));

  return colorList.flatMap((color) =>
    sizeList.map((size) => {
      const key = optionKey(color, size);
      const existingSku = existingByKey.get(key);
      if (existingSku) {
        return { key, color, size, sku: existingSku, exists: true };
      }

      const base =
        [skuPart(productName, 12), skuPart(color, 8), skuPart(size, 6)]
          .filter(Boolean)
          .join("-") || "VAR";
      let generated = base;
      let suffix = 2;
      while (taken.has(generated.toLowerCase())) {
        generated = `${base}-${suffix}`;
        suffix += 1;
      }
      const override = skuOverrides[key];
      const sku = override !== undefined ? override : generated;
      if (sku.trim()) taken.add(sku.trim().toLowerCase());
      return { key, color, size, sku, exists: false };
    }),
  );
}

function OptionChips({
  label,
  placeholder,
  values,
  suggestions,
  showSwatch,
  onChange,
  onDraftChange,
}: {
  label: string;
  placeholder: string;
  values: string[];
  suggestions: string[];
  showSwatch?: boolean;
  onChange: (values: string[]) => void;
  onDraftChange: (draft: string) => void;
}) {
  const [draft, setDraft] = useState("");

  const add = (raw: string) => {
    const next = raw.trim();
    if (!next) return;
    if (values.some((value) => value.toLowerCase() === next.toLowerCase())) {
      setDraft("");
      onDraftChange("");
      return;
    }
    onChange([...values, next]);
    setDraft("");
    onDraftChange("");
  };

  const remove = (target: string) => {
    onChange(values.filter((value) => value.toLowerCase() !== target.toLowerCase()));
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {values.map((value) => (
            <button
              key={value}
              type="button"
              className="inline-flex items-center gap-1.5 rounded-full border bg-secondary px-2.5 py-1 text-xs"
              onClick={() => remove(value)}
              aria-label={`Remove ${value}`}
            >
              {showSwatch && (
                <span
                  className="size-2.5 rounded-full border"
                  style={{ backgroundColor: colorToSwatch(value) }}
                />
              )}
              {value}
              <X className="size-3" aria-hidden />
            </button>
          ))}
        </div>
      )}
      <Input
        value={draft}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => {
          setDraft(event.target.value);
          onDraftChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add(draft);
          }
        }}
        onBlur={() => add(draft)}
      />
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => {
            const selected = values.some(
              (value) => value.toLowerCase() === suggestion.toLowerCase(),
            );
            return (
              <button
                key={suggestion}
                type="button"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs",
                  selected ? "border-foreground bg-secondary" : "text-muted-foreground",
                )}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => (selected ? remove(suggestion) : add(suggestion))}
              >
                {showSwatch && (
                  <span
                    className="size-2.5 rounded-full border"
                    style={{ backgroundColor: colorToSwatch(suggestion) }}
                  />
                )}
                {suggestion}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminVariantsScreen() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const { items, pagination, isLoading } = useGetInventory({
    page,
    limit: 20,
    search: appliedSearch || undefined,
  });
  const { handleAddVariants, isAddingVariants } = useProductMutations();
  const { facets } = useGetProductFacets();
  const [open, setOpen] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [colors, setColors] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [skuOverrides, setSkuOverrides] = useState<Record<string, string>>({});
  const [colorDraft, setColorDraft] = useState("");
  const [sizeDraft, setSizeDraft] = useState("");
  const [optionError, setOptionError] = useState("");
  const priceTouched = useRef(false);

  const { products, isLoading: productsLoading } = useGetProducts({
    page: 1,
    limit: 50,
    search: productSearch.trim() || undefined,
  });

  const form = useForm<VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: { productId: "", price: 0, stock: 0, imageUrl: "" },
  });

  const productId = form.watch("productId");
  const { product: selected } = useGetProduct(productId);

  const productOptions = useMemo(() => {
    if (!selected || products.some((product) => product.id === selected.id)) {
      return products;
    }
    return [selected, ...products];
  }, [products, selected]);

  const activeColors = useMemo(
    () => withPending(colors, colorDraft),
    [colors, colorDraft],
  );
  const activeSizes = useMemo(
    () => withPending(sizes, sizeDraft),
    [sizes, sizeDraft],
  );
  const preview = useMemo(
    () =>
      selected
        ? buildPreview(
            selected.name,
            activeColors,
            activeSizes,
            selected.variants ?? [],
            skuOverrides,
          )
        : [],
    [selected, activeColors, activeSizes, skuOverrides],
  );
  const newCount = preview.filter((row) => !row.exists).length;

  useEffect(() => {
    if (!open || !selected || priceTouched.current) return;
    form.setValue("price", selected.price);
  }, [open, selected, form]);

  const openCreate = () => {
    priceTouched.current = false;
    setColors([]);
    setSizes([]);
    setColorDraft("");
    setSizeDraft("");
    setSkuOverrides({});
    setOptionError("");
    setProductSearch("");
    form.reset({ productId: "", price: 0, stock: 0, imageUrl: "" });
    setOpen(true);
  };

  const onSubmit = async (values: VariantFormValues) => {
    if (!selected) return;
    if (activeColors.length === 0 && activeSizes.length === 0) {
      setOptionError("Add at least one colour or size.");
      return;
    }
    const fresh = preview.filter((row) => !row.exists);
    if (fresh.length === 0) {
      setOptionError("Those colours and sizes are already on this product.");
      return;
    }
    const skus = fresh.map((row) => row.sku.trim());
    if (skus.some((sku) => sku.length === 0)) {
      setOptionError("Each new variant needs a SKU.");
      return;
    }
    if (new Set(skus.map((sku) => sku.toLowerCase())).size !== skus.length) {
      setOptionError("SKUs in this batch must be unique.");
      return;
    }

    setOptionError("");
    const result = await handleAddVariants(
      selected.id,
      fresh.map((row) => ({
        color: row.color || undefined,
        size: row.size || undefined,
        sku: row.sku.trim(),
        price: values.price,
        stock: values.stock,
        imageUrl: values.imageUrl || undefined,
      })),
    );
    if (result) setOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Variants</h1>
          <p className="mt-1 max-w-xl text-muted-foreground">
            Add colours and sizes to a product in one step. Each combination
            becomes its own variant, with a SKU filled in for you.
          </p>
        </div>
        <Button onClick={openCreate} className="rounded-full">
          <Plus className="mr-2 size-4" aria-hidden />
          Add variants
        </Button>
      </div>

      <form
        className="flex flex-wrap items-center gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
      >
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search SKU or product"
          className="max-w-xs"
          aria-label="Search variants"
        />
        <Button type="submit" variant="outline" className="rounded-full">
          Search
        </Button>
      </form>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Product</th>
              <th className="p-3.5 font-medium">Colour</th>
              <th className="p-3.5 font-medium">Size</th>
              <th className="p-3.5 font-medium">SKU</th>
              <th className="p-3.5 font-medium">Price</th>
              <th className="p-3.5 font-medium">Stock</th>
              <th className="p-3.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-6 text-muted-foreground">
                  No variants yet.
                </td>
              </tr>
            ) : (
              items.map((row) => (
                <tr key={row.variantId} className="border-b last:border-0">
                  <td className="p-3.5">
                    <span className="font-medium">{row.productName}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {row.categoryName}
                    </span>
                  </td>
                  <td className="p-3.5">
                    {row.color ? (
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="size-2.5 rounded-full border"
                          style={{ backgroundColor: colorToSwatch(row.color) }}
                        />
                        {row.color}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="p-3.5">
                    {row.size ?? <span className="text-muted-foreground">—</span>}
                  </td>
                  <td className="p-3.5 font-mono text-xs">{row.sku}</td>
                  <td className="p-3.5 tabular-nums">{formatPrice(row.price)}</td>
                  <td className="p-3.5 tabular-nums">{row.stock}</td>
                  <td className="p-3.5">
                    <Badge variant={row.isActive ? "secondary" : "outline"}>
                      {row.isActive ? "Active" : "Inactive"}
                    </Badge>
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
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add variants</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="productId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product</FormLabel>
                    <FormControl>
                      <div className="space-y-2">
                        <Input
                          value={productSearch}
                          onChange={(event) => setProductSearch(event.target.value)}
                          placeholder="Search products"
                          aria-label="Search products"
                        />
                        <select
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                          value={field.value}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                          onChange={(event) => {
                            const nextId = event.target.value;
                            field.onChange(nextId);
                            setSkuOverrides({});
                            setOptionError("");
                            const match = productOptions.find(
                              (product) => product.id === nextId,
                            );
                            if (match && !priceTouched.current) {
                              form.setValue("price", match.price);
                            }
                          }}
                        >
                          <option value="" disabled>
                            {productsLoading ? "Loading products…" : "Select product"}
                          </option>
                          {productOptions.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                              {product.category?.name ? ` · ${product.category.name}` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    </FormControl>
                    <FormMessage />
                    {productOptions.length === 0 && !productsLoading && (
                      <p className="text-sm text-muted-foreground">
                        No products match. Create one on{" "}
                        <Link href="/admin/products" className="underline underline-offset-4">
                          Products
                        </Link>{" "}
                        first.
                      </p>
                    )}
                  </FormItem>
                )}
              />

              {selected && (selected.variants ?? []).length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Already on this product</p>
                  <div className="flex flex-wrap gap-2">
                    {(selected.variants ?? []).map((variant) => (
                      <span
                        key={variant.id}
                        className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {variant.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <OptionChips
                label="Colours"
                placeholder="Type a colour and press Enter"
                values={colors}
                suggestions={(facets?.colors ?? []).slice(0, 16)}
                showSwatch
                onChange={(next) => {
                  setColors(next);
                  setOptionError("");
                }}
                onDraftChange={setColorDraft}
              />
              <OptionChips
                label="Sizes"
                placeholder="Type a size and press Enter"
                values={sizes}
                suggestions={(facets?.sizes ?? []).slice(0, 16)}
                onChange={(next) => {
                  setSizes(next);
                  setOptionError("");
                }}
                onDraftChange={setSizeDraft}
              />
              <p className="text-xs text-muted-foreground">
                Enter colours, sizes, or both. When you enter both, every colour
                is paired with every size.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min={0}
                          value={field.value}
                          onChange={(event) => {
                            priceTouched.current = true;
                            field.onChange(Number(event.target.value));
                          }}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="stock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stock each</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          step={1}
                          value={field.value}
                          onChange={(event) => field.onChange(Number(event.target.value))}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <ImageField
                        label="Image for these variants"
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

              {preview.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    {newCount} new
                    {preview.length - newCount > 0
                      ? ` · ${preview.length - newCount} already on this product`
                      : ""}
                  </p>
                  <ul className="space-y-2">
                    {preview.map((row) => (
                      <li
                        key={row.key}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-3 py-2"
                      >
                        <span className="text-sm">{variantLabel(row.color, row.size)}</span>
                        {row.exists ? (
                          <span className="text-xs text-muted-foreground">
                            Already added · {row.sku}
                          </span>
                        ) : (
                          <Input
                            value={row.sku}
                            aria-label={`SKU for ${variantLabel(row.color, row.size)}`}
                            className="h-8 max-w-[200px] font-mono text-xs"
                            onChange={(event) =>
                              setSkuOverrides((current) => ({
                                ...current,
                                [row.key]: event.target.value,
                              }))
                            }
                          />
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {optionError && <p className="text-sm text-destructive">{optionError}</p>}

              <Button
                type="submit"
                className="w-full"
                disabled={isAddingVariants || !selected}
              >
                {newCount > 1 ? `Add ${newCount} variants` : "Add variant"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
