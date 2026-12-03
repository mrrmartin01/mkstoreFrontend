"use client";

import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { useGetCategories, useCategoryMutations } from "@/hooks/categories";
import type { ProductCategory } from "@/types/category";

const categorySchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(80)
    .refine(
      (value) => !["uncategorised", "uncategorized"].includes(value.trim().toLowerCase()),
      "Uncategorised is not allowed. Use a real category name.",
    ),
  description: z.string().max(400).optional(),
  isActive: z.boolean().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export default function AdminCategoriesScreen() {
  const { categories, isLoading } = useGetCategories();
  const { handleCreate, handleUpdate, handleDelete, isCreating, isUpdating } =
    useCategoryMutations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductCategory | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", isActive: true },
  });

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: "", description: "", isActive: true });
    setOpen(true);
  };

  const openEdit = (category: ProductCategory) => {
    setEditing(category);
    form.reset({
      name: category.name,
      description: category.description ?? "",
      isActive: category.isActive,
    });
    setOpen(true);
  };

  const onSubmit = async (values: CategoryFormValues) => {
    const payload = {
      name: values.name,
      description: values.description || undefined,
      isActive: values.isActive,
    };
    const result = editing
      ? await handleUpdate(editing.id, payload)
      : await handleCreate(payload);
    if (result) setOpen(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Categories</h1>
          <p className="mt-1 text-muted-foreground">
            Organise the catalogue customers browse in the shop.
          </p>
        </div>
        <Button onClick={openCreate} className="rounded-full">
          <Plus className="mr-2 size-4" aria-hidden />
          New category
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Name</th>
              <th className="p-3.5 font-medium">Description</th>
              <th className="p-3.5 font-medium">Status</th>
              <th className="p-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-muted-foreground">
                  No categories yet.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id} className="border-b last:border-0">
                  <td className="p-3.5 font-medium">{category.name}</td>
                  <td className="p-3.5 text-muted-foreground">
                    {category.description || "-"}
                  </td>
                  <td className="p-3.5">
                    <Badge variant={category.isActive ? "secondary" : "outline"}>
                      {category.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-3.5">
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="rounded-full"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => openEdit(category)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      {category.isActive && (
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-full"
                          aria-label={`Deactivate ${category.name}`}
                          onClick={() => handleDelete(category.id)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit category" : "New category"}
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
                {editing ? "Save changes" : "Create category"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
