"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Package,
  ShoppingBag,
  Store,
} from "lucide-react";
import {
  AttentionSnapshotChart,
  ChannelMixChart,
  SalesTrendChart,
  StockHealthChart,
} from "@/components/admin/charts";
import {
  useGetReportsOverview,
  useGetSalesReport,
  useGetStockReport,
} from "@/hooks/reports";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function AdminDashboardScreen() {
  const { overview, isLoading } = useGetReportsOverview();
  const { report, isLoading: salesLoading } = useGetSalesReport("daily");
  const { stock, isLoading: stockLoading } = useGetStockReport();

  const todayLabel = new Intl.DateTimeFormat("en-GH", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const watchCount =
    (overview?.pendingUnpaidCount ?? 0) + (overview?.lowStockCount ?? 0);

  const heroStats = [
    {
      label: "This week",
      value: overview ? formatPrice(overview.weekSales) : "—",
      hint: overview ? `${overview.paidOrderCount} paid orders` : "Loading",
    },
    {
      label: "This month",
      value: overview ? formatPrice(overview.monthSales) : "—",
      hint: "Gross paid sales",
    },
    {
      label: "Refunds today",
      value: overview ? formatPrice(overview.todayRefunds) : "—",
      hint: "Recorded refunds",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1100px] space-y-6 md:space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#86868b]">
            {todayLabel}
          </p>
          <h1 className="mt-1 text-[34px] font-semibold tracking-[-0.04em] text-[#1d1d1f] dark:text-white md:text-[40px]">
            Overview
          </h1>
          <p className="mt-1 max-w-xl text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
            Sales pulse, channel mix, and the exceptions that need a decision
            today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/pos"
            className="inline-flex items-center gap-2 rounded-full bg-[#1d1d1f] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-[#1d1d1f]"
          >
            <Store className="size-3.5" aria-hidden />
            New POS sale
          </Link>
          <Link
            href="/admin/sales"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-semibold text-[#1d1d1f] ring-1 ring-black/10 transition hover:bg-[#f5f5f7] dark:bg-transparent dark:text-white dark:ring-white/15 dark:hover:bg-white/5"
          >
            Sales analysis
            <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
        </div>
      </header>

      <section className="overflow-hidden rounded-[32px] border border-black/[0.04] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617]">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
          <div className="relative overflow-hidden border-b border-black/[0.05] p-6 md:p-8 lg:border-b-0 lg:border-r dark:border-white/10">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(0,113,227,0.16),transparent_70%)]"
            />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[13px] font-medium text-[#6e6e73]">
                  Today&apos;s paid sales
                </p>
                {watchCount > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ff9f0a]/15 px-2.5 py-1 text-[11px] font-semibold text-[#9a5b00]">
                    <AlertTriangle className="size-3" aria-hidden />
                    {watchCount} to review
                  </span>
                ) : (
                  <span className="rounded-full bg-[#30d158]/15 px-2.5 py-1 text-[11px] font-semibold text-[#0f7a32]">
                    Clear
                  </span>
                )}
              </div>
              <p className="mt-3 text-[44px] font-semibold tabular-nums tracking-[-0.05em] text-[#1d1d1f] dark:text-white md:text-[56px]">
                {isLoading || !overview
                  ? "—"
                  : formatPrice(overview.todaySales)}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[#6e6e73]">
                <span className="inline-flex items-center gap-1.5">
                  <Store className="size-3.5 text-[var(--apple-blue)]" aria-hidden />
                  {overview ? overview.posSalesToday : "—"} POS today
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="size-3.5 text-[var(--apple-blue)]" aria-hidden />
                  {overview ? overview.paidOrderCount : "—"} paid · 7 days
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Package className="size-3.5 text-[var(--apple-blue)]" aria-hidden />
                  {overview ? overview.lowStockCount : "—"} low stock
                </span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 lg:grid-cols-1">
            {isLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-[104px] animate-pulse border-b border-black/[0.05] bg-[#f5f5f7]/70 last:border-b-0 dark:border-white/10 dark:bg-white/[0.03] sm:border-b-0 sm:border-r sm:last:border-r-0 lg:border-b lg:border-r-0 lg:last:border-b-0"
                  />
                ))
              : heroStats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={cn(
                      "border-black/[0.05] p-5 dark:border-white/10 md:p-6",
                      index < heroStats.length - 1 &&
                        "border-b sm:border-b-0 sm:border-r lg:border-b lg:border-r-0",
                    )}
                  >
                    <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                      {stat.label}
                    </p>
                    <p className="mt-2 text-[24px] font-semibold tabular-nums tracking-tight md:text-[26px]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[12px] text-[#6e6e73]">{stat.hint}</p>
                  </div>
                ))}
          </div>
        </div>
      </section>

      <SalesTrendChart
        items={report?.items ?? []}
        loading={salesLoading}
        title="Sales pulse"
        subtitle="Net Ghana Cedis and order count · last 14 days"
        height={280}
        fillDays={14}
      />

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <AttentionSnapshotChart overview={overview} loading={isLoading} />
        <StockHealthChart stock={stock} loading={stockLoading} />
        <ChannelMixChart
          items={report?.items ?? []}
          loading={salesLoading}
        />
      </div>
    </div>
  );
}
