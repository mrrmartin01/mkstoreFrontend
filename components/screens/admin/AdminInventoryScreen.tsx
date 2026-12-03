"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useGetInventory, useProductMutations } from "@/hooks/products";
import { useAppSelector } from "@/redux/reduxHook";
import { canManageCatalogue } from "@/types/user";
import { formatPrice } from "@/lib/format";

export default function AdminInventoryScreen() {
  const role = useAppSelector((s) => s.auth.user?.role);
  const canAdjust = canManageCatalogue(role);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const { items, pagination, isLoading } = useGetInventory({
    page,
    limit: 20,
    search: appliedSearch || undefined,
    lowStock: lowStockOnly || undefined,
  });
  const { handleAdjustStock, isAdjusting } = useProductMutations();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Inventory</h1>
        <p className="mt-1 text-muted-foreground">
          Variant stock across the catalogue. Low-stock items sit at or below
          the configured threshold.
        </p>
      </div>

      <form
        className="flex flex-wrap items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setAppliedSearch(search.trim());
        }}
      >
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search SKU or product"
          className="max-w-xs"
          aria-label="Search inventory"
        />
        <Button type="submit" variant="outline" className="rounded-full">
          Search
        </Button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => {
              setLowStockOnly(e.target.checked);
              setPage(1);
            }}
            className="size-4"
          />
          Low stock only
        </label>
      </form>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Product</th>
              <th className="p-3.5 font-medium">SKU</th>
              <th className="p-3.5 font-medium">Variant</th>
              <th className="p-3.5 font-medium">Price</th>
              <th className="p-3.5 font-medium">Stock</th>
              {canAdjust && <th className="p-3.5 font-medium">Adjust</th>}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={canAdjust ? 6 : 5} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={canAdjust ? 6 : 5} className="p-6 text-muted-foreground">
                  No inventory rows.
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
                  <td className="p-3.5 font-mono text-xs">{row.sku}</td>
                  <td className="p-3.5 text-muted-foreground">
                    {[row.color, row.size].filter(Boolean).join(" / ") || "Default"}
                  </td>
                  <td className="p-3.5 tabular-nums">{formatPrice(row.price)}</td>
                  <td className="p-3.5">
                    <span className="tabular-nums">{row.stock}</span>
                    {row.isOutOfStock ? (
                      <Badge variant="outline" className="ml-2">
                        Out
                      </Badge>
                    ) : row.isLowStock ? (
                      <Badge className="ml-2 bg-brand text-brand-foreground">
                        Low
                      </Badge>
                    ) : null}
                  </td>
                  {canAdjust && (
                    <td className="p-3.5">
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-full"
                          disabled={isAdjusting || row.stock < 1}
                          aria-label={`Decrease stock for ${row.sku}`}
                          onClick={() =>
                            handleAdjustStock({ variantId: row.variantId, delta: -1 })
                          }
                        >
                          <Minus className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="rounded-full"
                          disabled={isAdjusting}
                          aria-label={`Increase stock for ${row.sku}`}
                          onClick={() =>
                            handleAdjustStock({ variantId: row.variantId, delta: 1 })
                          }
                        >
                          <Plus className="size-4" />
                        </Button>
                      </div>
                    </td>
                  )}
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
    </div>
  );
}
