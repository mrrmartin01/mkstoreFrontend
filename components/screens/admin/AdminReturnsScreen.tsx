"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PackageMinus, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useCreateStoreReturnMutation,
  useGetReturnsQuery,
  useReviewReturnMutation,
} from "@/redux/services/returns/returnsApiSlice";
import { useGetInventoryQuery } from "@/redux/services/products/productsApiSlice";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/format";
import { canManageCatalogue, canRecordRefund } from "@/types/user";
import { useAppSelector } from "@/redux/reduxHook";
import type { GoodsReturn, ReturnStatus } from "@/types/returns";
import { cn } from "@/lib/utils";

type ListFilter = "needs_review" | "all" | "store";

const statusTone: Record<ReturnStatus, string> = {
  PENDING: "border-amber-500/40 text-amber-700 dark:text-amber-400",
  APPROVED: "border-emerald-500/40 text-emerald-700 dark:text-emerald-400",
  REJECTED: "border-red-500/40 text-red-700 dark:text-red-400",
  COMPLETED: "border-black/10 text-muted-foreground dark:border-white/15",
};

const reasonLabel: Record<GoodsReturn["reason"], string> = {
  DAMAGED: "Damaged",
  DEFECTIVE: "Defective",
  WRONG_ITEM: "Wrong item",
  OTHER: "Other",
};

export default function AdminReturnsScreen() {
  const user = useAppSelector((s) => s.auth.user);
  const { toast } = useToast();
  const canWriteOff =
    canManageCatalogue(user?.role) || user?.role === "CASHIER";
  const canReview = canRecordRefund(user?.role);

  const { data, isLoading } = useGetReturnsQuery();
  const returns = Array.isArray(data) ? data : [];
  const { data: inventory } = useGetInventoryQuery(
    { limit: 100 },
    { skip: !canWriteOff },
  );
  const [createStoreReturn, createState] = useCreateStoreReturnMutation();
  const [reviewReturn, reviewState] = useReviewReturnMutation();

  const [listFilter, setListFilter] = useState<ListFilter>("needs_review");
  const [listSearch, setListSearch] = useState("");
  const [writeOffOpen, setWriteOffOpen] = useState(false);
  const [variantId, setVariantId] = useState("");
  const [variantSearch, setVariantSearch] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [restockOnApprove, setRestockOnApprove] = useState(false);

  const pendingCustomer = useMemo(
    () =>
      returns.filter(
        (row) => row.status === "PENDING" && row.kind === "CUSTOMER",
      ),
    [returns],
  );

  const variants = inventory?.items ?? [];
  const filteredVariants = useMemo(() => {
    const q = variantSearch.trim().toLowerCase();
    if (!q) return variants.slice(0, 40);
    return variants
      .filter((row) =>
        [row.productName, row.sku, row.color, row.size]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 40);
  }, [variants, variantSearch]);

  const selectedVariant = variants.find((row) => row.variantId === variantId);

  const visibleReturns = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return returns.filter((row) => {
      if (listFilter === "needs_review") {
        if (!(row.status === "PENDING" && row.kind === "CUSTOMER")) return false;
      } else if (listFilter === "store") {
        if (row.kind !== "STORE") return false;
      }
      if (!q) return true;
      return [row.productName, row.variantLabel, row.notes, row.orderId, row.reason]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [returns, listFilter, listSearch]);

  const resetWriteOff = () => {
    setVariantId("");
    setVariantSearch("");
    setQuantity("1");
    setNotes("");
  };

  const onStoreWriteOff = async () => {
    if (!variantId) return;
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      toast({ title: "Enter a valid quantity", variant: "error" });
      return;
    }
    try {
      await createStoreReturn({
        variantId,
        quantity: qty,
        reason: "DAMAGED",
        notes:
          notes.trim() ||
          "Damaged goods returned to supplier / written off",
        restock: false,
      }).unwrap();
      resetWriteOff();
      setWriteOffOpen(false);
      toast({ title: "Damaged stock written off", variant: "success" });
    } catch {
      toast({ title: "Could not record write-off", variant: "error" });
    }
  };

  const onReview = async (
    row: GoodsReturn,
    decision: "APPROVED" | "REJECTED",
  ) => {
    setReviewingId(row.id);
    try {
      await reviewReturn({
        id: row.id,
        body: {
          decision,
          restock: decision === "APPROVED" ? restockOnApprove : false,
          notes:
            decision === "APPROVED"
              ? restockOnApprove
                ? "Approved — item restocked"
                : "Approved — damaged, not restocked"
              : "Return declined",
        },
      }).unwrap();
      toast({
        title: decision === "APPROVED" ? "Return approved" : "Return rejected",
        variant: "success",
      });
      setRestockOnApprove(false);
    } catch {
      toast({ title: "Could not review return", variant: "error" });
    } finally {
      setReviewingId(null);
    }
  };

  const filters: { id: ListFilter; label: string; count?: number }[] = [
    {
      id: "needs_review",
      label: "Needs review",
      count: pendingCustomer.length,
    },
    { id: "all", label: "All returns" },
    { id: "store", label: "Store write-offs" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Returns</h1>
          <p className="mt-1 max-w-xl text-muted-foreground">
            Review customer damaged-goods requests, then record any in-store
            stock you write off or send back to a supplier.
          </p>
        </div>
        {canWriteOff ? (
          <Button
            className="rounded-full"
            onClick={() => {
              resetWriteOff();
              setWriteOffOpen(true);
            }}
          >
            <PackageMinus className="mr-2 size-4" aria-hidden />
            Write off stock
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Waiting on you
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {pendingCustomer.length}
          </p>
        </div>
        <div className="rounded-2xl border px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            All returns
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {returns.length}
          </p>
        </div>
        <div className="rounded-2xl border px-4 py-3">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            Store write-offs
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {returns.filter((row) => row.kind === "STORE").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = listFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setListFilter(filter.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  active
                    ? "border-foreground bg-foreground text-background"
                    : "border-black/10 hover:bg-secondary/60 dark:border-white/15",
                )}
              >
                {filter.label}
                {typeof filter.count === "number" ? (
                  <span className="ml-1.5 tabular-nums opacity-80">
                    {filter.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
        <div className="relative ml-auto w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={listSearch}
            onChange={(e) => setListSearch(e.target.value)}
            placeholder="Search product, SKU, notes…"
            className="pl-9"
            aria-label="Search returns"
          />
        </div>
      </div>

      {canReview && listFilter === "needs_review" && pendingCustomer.length > 0 ? (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="size-4 rounded border"
            checked={restockOnApprove}
            onChange={(e) => setRestockOnApprove(e.target.checked)}
          />
          Restock approved items into sellable inventory
        </label>
      ) : null}

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Item</th>
              <th className="p-3.5 font-medium">Type</th>
              <th className="p-3.5 font-medium">Reason</th>
              <th className="p-3.5 font-medium">Qty</th>
              <th className="p-3.5 font-medium">Order</th>
              <th className="p-3.5 font-medium">When</th>
              <th className="p-3.5 font-medium">Status</th>
              <th className="p-3.5 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={8} className="p-6 text-muted-foreground">
                  Loading returns…
                </td>
              </tr>
            ) : visibleReturns.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-6 text-muted-foreground">
                  {listFilter === "needs_review"
                    ? "Nothing waiting for review."
                    : "No returns match this view."}
                </td>
              </tr>
            ) : (
              visibleReturns.map((row) => {
                const busy =
                  reviewState.isLoading && reviewingId === row.id;
                const showReview =
                  row.status === "PENDING" &&
                  row.kind === "CUSTOMER" &&
                  canReview;
                return (
                  <tr key={row.id} className="border-b last:border-0 align-top">
                    <td className="p-3.5">
                      <p className="font-medium">{row.productName}</p>
                      <p className="text-xs text-muted-foreground">
                        {row.variantLabel}
                      </p>
                      {row.notes ? (
                        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                          {row.notes}
                        </p>
                      ) : null}
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline">
                        {row.kind === "CUSTOMER" ? "Customer" : "Store"}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {reasonLabel[row.reason]}
                    </td>
                    <td className="p-3.5 tabular-nums">{row.quantity}</td>
                    <td className="p-3.5">
                      {row.orderId ? (
                        <Link
                          href={`/orders/${row.orderId}`}
                          className="font-mono text-xs text-link hover:underline"
                        >
                          {row.orderId.slice(0, 10)}…
                        </Link>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="p-3.5">
                      <Badge
                        variant="outline"
                        className={statusTone[row.status]}
                      >
                        {row.status === "PENDING"
                          ? "Pending"
                          : row.status === "APPROVED"
                            ? "Approved"
                            : row.status === "REJECTED"
                              ? "Rejected"
                              : "Completed"}
                      </Badge>
                      {row.restock ? (
                        <span className="mt-1 block text-[11px] text-muted-foreground">
                          Restocked
                        </span>
                      ) : null}
                    </td>
                    <td className="p-3.5">
                      {showReview ? (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            className="rounded-full"
                            disabled={busy}
                            onClick={() => void onReview(row, "APPROVED")}
                          >
                            {busy ? "…" : "Approve"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                            disabled={busy}
                            onClick={() => void onReview(row, "REJECTED")}
                          >
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Dialog
        open={writeOffOpen}
        onOpenChange={(open) => {
          setWriteOffOpen(open);
          if (!open) resetWriteOff();
        }}
      >
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="space-y-1.5 border-b px-6 py-5 text-left">
            <DialogTitle>Write off damaged stock</DialogTitle>
            <DialogDescription>
              Removes sellable units for goods you discard or return to a
              supplier — not a customer refund.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 px-6 py-5">
            <div className="space-y-2">
              <label
                className="text-sm font-medium leading-none"
                htmlFor="variant-search"
              >
                Variant
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <Input
                  id="variant-search"
                  value={variantSearch}
                  onChange={(e) => setVariantSearch(e.target.value)}
                  placeholder="Search product or SKU"
                  className="h-10 pl-9"
                />
              </div>
              <div className="h-44 overflow-y-auto rounded-xl border bg-background">
                {filteredVariants.length === 0 ? (
                  <p className="flex h-full items-center justify-center px-3 text-sm text-muted-foreground">
                    No variants match.
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {filteredVariants.map((row) => {
                      const selected = row.variantId === variantId;
                      const detail =
                        [row.color, row.size].filter(Boolean).join(" / ") ||
                        "Default";
                      return (
                        <li key={row.variantId}>
                          <button
                            type="button"
                            className={cn(
                              "grid w-full grid-cols-[1fr_auto] items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary/50",
                              selected && "bg-secondary",
                            )}
                            onClick={() => setVariantId(row.variantId)}
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-medium">
                                {row.productName}
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                {detail} · {row.sku}
                              </span>
                            </span>
                            <span className="shrink-0 text-right text-xs tabular-nums text-muted-foreground">
                              {row.stock}
                              <span className="block font-normal opacity-70">
                                in stock
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex h-4 items-center justify-between gap-2">
                  <label
                    className="text-sm font-medium leading-none"
                    htmlFor="write-off-qty"
                  >
                    Quantity
                  </label>
                </div>
                <Input
                  id="write-off-qty"
                  type="number"
                  min={1}
                  max={selectedVariant?.stock ?? undefined}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  disabled={!selectedVariant}
                  className="h-10"
                />
              </div>
              <div className="space-y-2">
                <div className="flex h-4 items-center">
                  <p className="text-sm font-medium leading-none">In stock</p>
                </div>
                <div className="flex h-10 items-center rounded-md border bg-muted/40 px-3 text-sm tabular-nums text-muted-foreground">
                  {selectedVariant ? selectedVariant.stock : "Select a variant"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label
                className="text-sm font-medium leading-none"
                htmlFor="write-off-notes"
              >
                Notes
                <span className="ml-1 font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <textarea
                id="write-off-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="e.g. Returned to supplier — wet carton"
                className="flex min-h-[84px] w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 border-t bg-secondary/30 px-6 py-4 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              className="min-w-[96px]"
              onClick={() => setWriteOffOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="min-w-[148px]"
              disabled={!variantId || createState.isLoading}
              onClick={() => void onStoreWriteOff()}
            >
              {createState.isLoading ? "Saving…" : "Confirm write-off"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
