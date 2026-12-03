"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Banknote,
  CloudOff,
  CloudUpload,
  RefreshCw,
  Search,
  Wifi,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import QtyStepper from "@/components/store/QtyStepper";
import PosReceiptDialog from "@/components/store/PosReceiptDialog";
import {
  useGetPosCatalogueQuery,
  useGetSettingsQuery,
} from "@/redux/services/store/storeApiSlice";
import { usePosMutations } from "@/hooks/pos";
import { useToast } from "@/hooks/use-toast";
import { colorToSwatch } from "@/lib/colorSwatch";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import {
  computeTicketTotals,
  receiptFromOrder,
  receiptFromTicket,
  type PosReceiptData,
} from "@/lib/posReceipt";
import type { PaymentProvider } from "@/types/order";
import type { PosCatalogueItem } from "@/types/store";
import {
  applyLocalSale,
  isDuplicateSaleConflict,
  listQueuedSales,
  loadCatalogue,
  newClientSaleId,
  queuedSaleDisplay,
  removeQueuedSale,
  saveCatalogue,
  updateQueuedSale,
  queueSale,
  type QueuedSale,
} from "@/lib/posOffline";

type TicketLine = {
  variant: PosCatalogueItem;
  quantity: number;
};

type PosProductGroup = {
  name: string;
  imageUrl: string | null;
  variants: PosCatalogueItem[];
};

function variantLabel(item: PosCatalogueItem) {
  return [item.color, item.size].filter(Boolean).join(" · ") || item.sku;
}

function priceRangeLabel(variants: PosCatalogueItem[]) {
  const prices = variants.map((variant) => variant.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatPrice(min)
    : `${formatPrice(min)} – ${formatPrice(max)}`;
}

function snapshotFromTicket(
  lines: TicketLine[],
  rates: { taxPercent: number; vatPercent: number },
) {
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce(
    (sum, line) => sum + line.variant.price * line.quantity,
    0,
  );
  const totals = computeTicketTotals({
    subtotal,
    taxPercent: rates.taxPercent,
    vatPercent: rates.vatPercent,
  });
  const names = [
    ...new Set(lines.map((line) => line.variant.name).filter(Boolean)),
  ];
  const summary =
    names.length === 0
      ? `${count} item${count === 1 ? "" : "s"}`
      : names.length === 1
        ? names[0]
        : `${names[0]} +${names.length - 1}`;
  return { total: totals.total, itemCount: count, summary };
}

function formatQueueTime(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function AdminPosScreen() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<Extract<PaymentProvider, "CASH" | "CARD">>("CASH");
  const [ticket, setTicket] = useState<TicketLine[]>([]);
  const [picker, setPicker] = useState<PosProductGroup | null>(null);
  const [receipt, setReceipt] = useState<PosReceiptData | null>(null);
  const [cached, setCached] = useState<PosCatalogueItem[]>([]);
  const [queue, setQueue] = useState<QueuedSale[]>([]);
  const [browserOnline, setBrowserOnline] = useState(
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [syncing, setSyncing] = useState(false);
  const {
    data: liveCatalogue,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetPosCatalogueQuery(undefined, {
    refetchOnReconnect: true,
  });
  const { data: settings } = useGetSettingsQuery();
  const { handleCreateSale, isCreatingSale } = usePosMutations();
  const taxPercent = settings?.taxPercent ?? 0;
  const vatPercent = settings?.vatPercent ?? 0;

  const apiOffline =
    isError || (!liveCatalogue && !isLoading && cached.length > 0);
  const workingOffline = !browserOnline || apiOffline;
  const pendingCount = queue.filter((sale) => sale.status === "pending").length;
  const conflictCount = queue.filter((sale) => sale.status === "conflict").length;
  const openQueue = useMemo(
    () => queue.filter((sale) => sale.status !== "synced"),
    [queue],
  );

  const persistQueue = useCallback(async () => {
    setQueue(await listQueuedSales());
  }, []);

  const syncQueue = useCallback(async () => {
    if (!browserOnline) return;
    setSyncing(true);
    try {
      const queued = await listQueuedSales();
      const toSync = queued.filter(
        (sale) =>
          sale.status === "pending" ||
          (sale.status === "conflict" && isDuplicateSaleConflict(sale.error)),
      );
      for (const sale of toSync) {
        const result = await handleCreateSale(
          {
            items: sale.items,
            paymentMethod: sale.paymentMethod,
            customerName: sale.customerName,
            clientSaleId: sale.clientSaleId,
          },
          { quiet: true },
        );
        if (result.ok) {
          await updateQueuedSale({
            ...sale,
            status: "synced",
            error: undefined,
          });
        } else if (result.kind === "network") {
          break;
        } else if (isDuplicateSaleConflict(result.message)) {
          // Server already has this offline sale id — safe to clear locally.
          await updateQueuedSale({
            ...sale,
            status: "synced",
            error: undefined,
          });
        } else {
          await updateQueuedSale({
            ...sale,
            status: "conflict",
            error:
              result.message || "Stock conflict or server rejected this sale",
          });
        }
      }
      await persistQueue();
      await refetch();
    } finally {
      setSyncing(false);
    }
  }, [browserOnline, handleCreateSale, persistQueue, refetch]);

  const markSaleSynced = async (sale: QueuedSale) => {
    await updateQueuedSale({
      ...sale,
      status: "synced",
      error: undefined,
    });
    await persistQueue();
    toast({
      title: "Marked as synced",
      description: "Removed from the waiting list. The sale stays on the server.",
      variant: "success",
    });
  };

  const dismissSale = async (sale: QueuedSale) => {
    await removeQueuedSale(sale.clientSaleId);
    await persistQueue();
    toast({
      title: "Removed from queue",
      description: "This waiting sale was cleared on this device only.",
    });
  };

  const retrySale = async (sale: QueuedSale) => {
    await updateQueuedSale({
      ...sale,
      status: "pending",
      error: undefined,
    });
    await persistQueue();
    await syncQueue();
  };

  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    void loadCatalogue().then(setCached);
    void listQueuedSales().then(setQueue);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js");
    }
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!liveCatalogue) return;
    void saveCatalogue(liveCatalogue).then(() => setCached(liveCatalogue));
  }, [liveCatalogue]);

  useEffect(() => {
    if (!browserOnline || apiOffline) return;
    void syncQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- connectivity flips only
  }, [browserOnline, apiOffline]);

  const catalogue = liveCatalogue ?? cached;
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return catalogue;
    return catalogue.filter((item) =>
      [item.name, item.sku, item.color, item.size].some((value) =>
        value?.toLowerCase().includes(term),
      ),
    );
  }, [catalogue, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, PosProductGroup>();
    for (const item of filtered) {
      const group = map.get(item.productId) ?? {
        name: item.name,
        imageUrl: item.imageUrl,
        variants: [],
      };
      if (!group.imageUrl && item.imageUrl) group.imageUrl = item.imageUrl;
      group.variants.push(item);
      map.set(item.productId, group);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const itemCount = useMemo(
    () => ticket.reduce((sum, line) => sum + line.quantity, 0),
    [ticket],
  );
  const ticketTotals = useMemo(() => {
    const subtotal = ticket.reduce(
      (sum, line) => sum + line.variant.price * line.quantity,
      0,
    );
    return computeTicketTotals({
      subtotal,
      taxPercent,
      vatPercent,
    });
  }, [ticket, taxPercent, vatPercent]);
  const total = ticketTotals.total;

  const addVariant = (variant: PosCatalogueItem) => {
    if (variant.stock <= 0) return;
    setTicket((current) => {
      const existing = current.find((line) => line.variant.id === variant.id);
      if (existing) {
        if (existing.quantity >= variant.stock) return current;
        return current.map((line) =>
          line.variant.id === variant.id
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...current, { variant, quantity: 1 }];
    });
  };

  const openProduct = (group: PosProductGroup) => {
    const available = group.variants.filter((variant) => variant.stock > 0);
    if (available.length === 1) {
      addVariant(available[0]);
      toast({
        title: "Added to ticket",
        description: `${group.name} · ${variantLabel(available[0])}`,
      });
      return;
    }
    setPicker(group);
  };

  const pickVariant = (variant: PosCatalogueItem) => {
    addVariant(variant);
    setPicker(null);
    toast({
      title: "Added to ticket",
      description: `${variant.name} · ${variantLabel(variant)}`,
    });
  };

  const setQuantity = (variantId: string, quantity: number) => {
    setTicket((current) =>
      current
        .map((line) => {
          if (line.variant.id !== variantId) return line;
          const next = Math.min(Math.max(quantity, 0), line.variant.stock);
          return { ...line, quantity: next };
        })
        .filter((line) => line.quantity > 0),
    );
  };

  const enqueueSale = async (
    payload: {
      items: Array<{ variantId: string; quantity: number }>;
      paymentMethod: "CASH" | "CARD";
      customerName?: string;
      clientSaleId: string;
    },
    lines: TicketLine[],
  ) => {
    const slip = receiptFromTicket({
      clientSaleId: payload.clientSaleId,
      customerName: payload.customerName,
      paymentMethod: payload.paymentMethod,
      lines,
      taxPercent,
      vatPercent,
      queued: true,
    });
    await queueSale({
      ...payload,
      ...snapshotFromTicket(lines, { taxPercent, vatPercent }),
      status: "pending",
      createdAt: new Date().toISOString(),
    });
    const nextCatalogue = await applyLocalSale(payload.items);
    setCached(nextCatalogue);
    setTicket([]);
    setCustomerName("");
    setReceipt(slip);
    await persistQueue();
    toast({
      title: "Sale queued",
      description: "Receipt ready - it will sync when the system is back online.",
      variant: "success",
    });
  };

  const completeSale = async () => {
    if (ticket.length === 0) return;
    const clientSaleId = newClientSaleId();
    const lines = [...ticket];
    const payload = {
      items: lines.map((line) => ({
        variantId: line.variant.id,
        quantity: line.quantity,
      })),
      paymentMethod,
      customerName: customerName.trim() || undefined,
      clientSaleId,
    };

    if (!browserOnline) {
      await enqueueSale(payload, lines);
      return;
    }

    const result = await handleCreateSale(payload);
    if (result.ok) {
      await queueSale({
        ...payload,
        status: "synced",
        createdAt: new Date().toISOString(),
      });
      setTicket([]);
      setCustomerName("");
      setReceipt(receiptFromOrder(result.order, paymentMethod));
      await persistQueue();
      const refreshed = await refetch();
      if (refreshed.error) {
        const nextCatalogue = await applyLocalSale(payload.items);
        setCached(nextCatalogue);
      }
      return;
    }

    if (result.kind === "network") {
      await enqueueSale(payload, lines);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-3rem)] flex-col">
      <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#1d1d1f]/90">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4 md:px-6">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#6e6e73] transition hover:text-[#1d1d1f] dark:hover:text-white"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Staff
          </Link>
          <div className="mx-2 h-4 w-px bg-black/10 dark:bg-white/15" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold tracking-[-0.02em]">
              Register
            </p>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium",
                workingOffline
                  ? "bg-[#fff4e5] text-[#9a5b00] dark:bg-[#3a2a12] dark:text-[#f5c16c]"
                  : "bg-[#e8f5e9] text-[#1b7a3d] dark:bg-[#14301c] dark:text-[#7ddea0]",
              )}
            >
              {workingOffline ? (
                <CloudOff className="size-3" aria-hidden />
              ) : (
                <Wifi className="size-3" aria-hidden />
              )}
              {workingOffline ? "Offline" : "Live"}
            </span>
            {(pendingCount > 0 || conflictCount > 0) && (
              <span className="hidden text-[12px] text-[#6e6e73] sm:inline">
                {pendingCount > 0 ? `${pendingCount} queued` : null}
                {pendingCount > 0 && conflictCount > 0 ? " · " : null}
                {conflictCount > 0 ? `${conflictCount} conflict` : null}
              </span>
            )}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-3 text-[12px]"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              <RefreshCw
                className={cn("mr-1.5 size-3.5", isFetching && "animate-spin")}
              />
              Refresh
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-3 text-[12px]"
              disabled={syncing || workingOffline || pendingCount === 0}
              onClick={() => void syncQueue()}
            >
              {syncing ? "Syncing…" : "Sync"}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1400px] flex-1 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="flex min-h-0 flex-col px-4 py-5 md:px-6">
          <div className="relative mb-5 max-w-xl">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#86868b]"
              aria-hidden
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, SKU, colour, size"
              className="h-12 rounded-full border-0 bg-white pl-11 text-[15px] shadow-sm ring-1 ring-black/[0.04] focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] dark:bg-[#1d1d1f] dark:ring-white/10"
              aria-label="Search catalogue"
              autoFocus
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto pb-8">
            {isLoading && !catalogue.length ? (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[88px] animate-pulse rounded-[20px] bg-white/70 dark:bg-[#1d1d1f]/70"
                  />
                ))}
              </div>
            ) : grouped.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center rounded-[28px] bg-white text-center dark:bg-[#1d1d1f]">
                <p className="text-[17px] font-medium tracking-[-0.02em]">
                  No pieces found
                </p>
                <p className="mt-1 max-w-sm text-[14px] text-[#6e6e73]">
                  {workingOffline
                    ? "Open Register once while the API is online to cache the catalogue."
                    : "Try another search."}
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {grouped.map(([productId, group]) => {
                  const available = group.variants.filter((v) => v.stock > 0);
                  const onTicketCount = group.variants.filter((variant) =>
                    ticket.some((line) => line.variant.id === variant.id),
                  ).length;
                  const soldOut = available.length === 0;
                  return (
                    <button
                      key={productId}
                      type="button"
                      disabled={soldOut}
                      onClick={() => openProduct(group)}
                      className={cn(
                        "flex h-[88px] items-center gap-3 overflow-hidden rounded-[20px] bg-white p-2.5 text-left shadow-sm ring-1 ring-black/[0.04] transition dark:bg-[#1d1d1f] dark:ring-white/10",
                        soldOut
                          ? "cursor-not-allowed opacity-55"
                          : "hover:ring-[var(--apple-blue)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)]",
                      )}
                    >
                      <div className="relative size-[64px] shrink-0 overflow-hidden rounded-[14px] bg-[#ececf0] dark:bg-[#111]">
                        {group.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={group.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center px-1 text-center text-[10px] text-[#86868b]">
                            {group.name}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pr-1">
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="truncate text-[14px] font-semibold tracking-[-0.02em]">
                            {group.name}
                          </h2>
                          {onTicketCount > 0 ? (
                            <span className="shrink-0 rounded-full bg-[var(--apple-blue)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                              {onTicketCount}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 truncate text-[13px] font-medium tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {soldOut ? "Out of stock" : priceRangeLabel(group.variants)}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#86868b]">
                          {soldOut
                            ? `${group.variants.length} variant${group.variants.length === 1 ? "" : "s"}`
                            : available.length === 1
                              ? `Tap to add · ${variantLabel(available[0])}`
                              : `${available.length} of ${group.variants.length} in stock`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <aside className="border-t border-black/[0.06] bg-white dark:border-white/10 dark:bg-[#1d1d1f] lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:border-l lg:border-t-0">
          <div className="flex h-full flex-col">
            <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/10">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                    Ticket
                  </p>
                  <p className="mt-1 text-[28px] font-semibold tracking-[-0.04em] tabular-nums">
                    {formatPrice(total)}
                  </p>
                </div>
                <p className="pb-1 text-[13px] text-[#86868b]">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </p>
              </div>
              {(ticketTotals.taxAmount > 0 || ticketTotals.vatAmount > 0) && (
                <div className="mt-2 space-y-0.5 text-[12px] text-[#6e6e73]">
                  <p>Subtotal {formatPrice(ticketTotals.subtotal)}</p>
                  {ticketTotals.taxAmount > 0 ? (
                    <p>
                      Tax ({ticketTotals.taxPercent}%){" "}
                      {formatPrice(ticketTotals.taxAmount)}
                    </p>
                  ) : null}
                  {ticketTotals.vatAmount > 0 ? (
                    <p>
                      VAT ({ticketTotals.vatPercent}%){" "}
                      {formatPrice(ticketTotals.vatAmount)}
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            {openQueue.length > 0 ? (
              <div className="shrink-0 border-b border-black/[0.06] px-4 py-2 dark:border-white/10">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                    Waiting · {openQueue.length}
                    {conflictCount > 0 ? ` · ${conflictCount} review` : ""}
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 shrink-0 rounded-full px-2 text-[11px]"
                    disabled={
                      syncing ||
                      workingOffline ||
                      (pendingCount === 0 &&
                        !openQueue.some(
                          (sale) =>
                            sale.status === "conflict" &&
                            isDuplicateSaleConflict(sale.error),
                        ))
                    }
                    onClick={() => void syncQueue()}
                  >
                    <CloudUpload className="mr-1 size-3" aria-hidden />
                    {syncing ? "…" : "Sync"}
                  </Button>
                </div>

                <ul className="max-h-[108px] space-y-1 overflow-y-auto">
                  {openQueue.map((sale) => {
                    const display = queuedSaleDisplay(sale, catalogue);
                    const conflict = sale.status === "conflict";
                    const alreadySaved = isDuplicateSaleConflict(sale.error);
                    return (
                      <li
                        key={sale.clientSaleId}
                        className={cn(
                          "rounded-xl px-2.5 py-1.5",
                          conflict
                            ? "bg-[#fff4e5] dark:bg-[#3a2a12]"
                            : "bg-[#f5f5f7] dark:bg-[#111]",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              {conflict ? (
                                <AlertTriangle
                                  className="size-3 shrink-0 text-[#9a5b00] dark:text-[#f5c16c]"
                                  aria-hidden
                                />
                              ) : null}
                              <p className="truncate text-[12px] font-medium tracking-[-0.01em]">
                                {display.summary}
                              </p>
                            </div>
                            <p className="truncate text-[10px] text-[#6e6e73] dark:text-[#a1a1a6]">
                              {formatQueueTime(sale.createdAt)}
                              {" · "}
                              {formatPrice(display.total)}
                              {" · "}
                              {conflict
                                ? alreadySaved
                                  ? "Already saved"
                                  : "Needs review"
                                : "Queued"}
                            </p>
                          </div>
                          {conflict ? (
                            <div className="flex shrink-0 items-center gap-0.5">
                              {alreadySaved ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 rounded-full px-2 text-[10px] font-semibold text-[#9a5b00]"
                                  onClick={() => void markSaleSynced(sale)}
                                >
                                  Clear
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 rounded-full px-2 text-[10px] font-semibold text-[#9a5b00]"
                                  disabled={syncing || workingOffline}
                                  onClick={() => void retrySale(sale)}
                                >
                                  Retry
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-6 rounded-full px-2 text-[10px] text-[#86868b]"
                                onClick={() => void dismissSale(sale)}
                              >
                                Remove
                              </Button>
                            </div>
                          ) : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {ticket.length === 0 ? (
                <div className="flex h-full min-h-40 flex-col items-center justify-center text-center">
                  <p className="text-[15px] font-medium tracking-[-0.02em]">
                    Empty ticket
                  </p>
                  <p className="mt-1 max-w-[220px] text-[13px] text-[#6e6e73]">
                    Tap a product on the left to add it here.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {ticket.map((line) => (
                    <li key={line.variant.id} className="flex gap-3">
                      <div className="size-14 shrink-0 overflow-hidden rounded-2xl bg-[#f5f5f7] dark:bg-[#111]">
                        {line.variant.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={line.variant.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium tracking-[-0.01em]">
                              {line.variant.name}
                            </p>
                            <p className="text-[12px] text-[#86868b]">
                              {variantLabel(line.variant)}
                            </p>
                          </div>
                          <p className="shrink-0 text-[14px] font-medium tabular-nums">
                            {formatPrice(line.variant.price * line.quantity)}
                          </p>
                        </div>
                        <div className="mt-2">
                          <QtyStepper
                            value={line.quantity}
                            min={0}
                            max={line.variant.stock}
                            label={`Quantity for ${line.variant.name}`}
                            onChange={(next) =>
                              setQuantity(line.variant.id, next)
                            }
                            className="h-9"
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="space-y-3 border-t border-black/[0.06] px-5 py-4 dark:border-white/10">
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in customer"
                aria-label="Customer name"
                className="h-11 rounded-full border-0 bg-[#f5f5f7] px-4 text-[14px] shadow-none focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] dark:bg-[#111]"
              />

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "CASH", label: "Cash", icon: Banknote },
                    { id: "CARD", label: "Card", icon: CreditCard },
                  ] as const
                ).map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={cn(
                        "inline-flex h-11 items-center justify-center gap-2 rounded-full text-[13px] font-medium transition",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed] dark:bg-[#111] dark:text-[#f5f5f7] dark:hover:bg-[#2a2a2c]",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                      {method.label}
                    </button>
                  );
                })}
              </div>

              <Button
                type="button"
                className="h-12 w-full rounded-full bg-[var(--apple-blue)] text-[15px] font-medium text-white hover:bg-[var(--apple-blue-hover)]"
                disabled={ticket.length === 0 || isCreatingSale}
                onClick={() => void completeSale()}
              >
                {isCreatingSale
                  ? "Recording…"
                  : workingOffline
                    ? `Queue · ${formatPrice(total)}`
                    : `Charge · ${formatPrice(total)}`}
              </Button>
            </div>
          </div>
        </aside>
      </div>

      <Dialog
        open={Boolean(picker)}
        onOpenChange={(open) => {
          if (!open) setPicker(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-hidden rounded-[28px] border-black/[0.06] p-0 sm:max-w-md dark:border-white/10">
          {picker ? (
            <>
              <DialogHeader className="border-b border-black/[0.06] px-5 py-4 text-left dark:border-white/10">
                <DialogTitle className="pr-8 text-[18px] tracking-tight">
                  {picker.name}
                </DialogTitle>
                <DialogDescription>
                  Choose a variant to add to the ticket.
                </DialogDescription>
              </DialogHeader>
              <ul className="max-h-[min(420px,55vh)] space-y-2 overflow-y-auto px-4 py-4">
                {picker.variants.map((variant) => {
                  const onTicket = ticket.find(
                    (line) => line.variant.id === variant.id,
                  );
                  const soldOut = variant.stock <= 0;
                  return (
                    <li key={variant.id}>
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => pickVariant(variant)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition",
                          soldOut
                            ? "cursor-not-allowed bg-[#f5f5f7] text-[#c7c7cc] dark:bg-[#111] dark:text-[#48484a]"
                            : onTicket
                              ? "bg-[var(--apple-blue)] text-white"
                              : "bg-[#f5f5f7] hover:bg-[#ececf0] dark:bg-[#111] dark:hover:bg-[#2a2a2c]",
                        )}
                      >
                        {variant.color ? (
                          <span
                            className="size-3.5 shrink-0 rounded-full ring-1 ring-black/10"
                            style={{
                              backgroundColor: colorToSwatch(variant.color),
                            }}
                          />
                        ) : (
                          <span className="size-3.5 shrink-0 rounded-full bg-[#d2d2d7]" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-semibold tracking-tight">
                            {variantLabel(variant)}
                          </p>
                          <p
                            className={cn(
                              "mt-0.5 text-[12px]",
                              onTicket && !soldOut
                                ? "text-white/75"
                                : "text-[#86868b]",
                            )}
                          >
                            {soldOut
                              ? "Out of stock"
                              : `${variant.stock} in stock · ${variant.sku}`}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-[14px] font-semibold tabular-nums">
                            {formatPrice(variant.price)}
                          </p>
                          {onTicket ? (
                            <p
                              className={cn(
                                "text-[11px]",
                                soldOut ? "text-[#86868b]" : "text-white/80",
                              )}
                            >
                              ×{onTicket.quantity} on ticket
                            </p>
                          ) : null}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <PosReceiptDialog receipt={receipt} onClose={() => setReceipt(null)} />
    </div>
  );
}
