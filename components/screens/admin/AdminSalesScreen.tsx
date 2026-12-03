"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Lightbulb,
  TriangleAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  ChannelMixChart,
  EarningsForecastChart,
  OrdersVolumeChart,
  ProfitEstimateChart,
  SalesBreakdownChart,
  SalesMomentumChart,
  SalesTrendChart,
  TopCustomersChart,
} from "@/components/admin/charts";
import { Button } from "@/components/ui/button";
import {
  useGetCustomerReport,
  useGetReportsOverview,
  useGetSalesReport,
  useGetStockReport,
} from "@/hooks/reports";
import { formatPrice } from "@/lib/format";
import { buildSalesAnalytics, type SalesInsight } from "@/lib/salesInsights";
import { buildSalesProjections } from "@/lib/salesProjections";
import { cn } from "@/lib/utils";
import type { SalesPeriod } from "@/types/report";

const periods: Array<{ id: SalesPeriod; label: string }> = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

export default function AdminSalesScreen() {
  const [period, setPeriod] = useState<SalesPeriod>("daily");
  const { overview, isLoading: overviewLoading } = useGetReportsOverview();
  const { report, isLoading } = useGetSalesReport(period);
  const { stock, isLoading: stockLoading } = useGetStockReport();
  const { customers, isLoading: customersLoading } = useGetCustomerReport();

  const analytics = useMemo(
    () =>
      buildSalesAnalytics({
        report,
        overview,
        stock,
        customers,
      }),
    [report, overview, stock, customers],
  );

  const projections = useMemo(
    () =>
      buildSalesProjections({
        items: report?.items ?? [],
        period,
        overview,
      }),
    [report, period, overview],
  );

  const periodLabel = `${period[0].toUpperCase()}${period.slice(1)}`;
  const loadingHero = overviewLoading && !overview && isLoading;

  const ribbon = [
    {
      label: "Net sales",
      value: loadingHero ? "—" : formatPrice(analytics.net),
      hint: `${analytics.orders} paid orders`,
    },
    {
      label: "Avg order",
      value: analytics.orders ? formatPrice(analytics.aov) : "—",
      hint: "Net ÷ paid",
    },
    {
      label: "Predicted annual",
      value: formatPrice(projections.annualTrendAdjusted),
      hint: "Trend-adjusted",
    },
    {
      label: "Est. profit",
      value: formatPrice(projections.estimatedProfit),
      hint: `${formatPrice(projections.estimatedAnnualProfit)} / yr`,
    },
    {
      label: "Refund rate",
      value: `${Math.round(analytics.refundRate)}%`,
      hint: formatPrice(analytics.refunded),
      alert: analytics.refundRate >= 12,
    },
    {
      label: "Decline streak",
      value:
        projections.decliningStreak > 0
          ? `${projections.decliningStreak}`
          : "0",
      hint:
        projections.softestDeclinePct !== null
          ? `Softest ${Math.round(projections.softestDeclinePct)}%`
          : "No soft periods",
      alert: projections.decliningStreak >= 2,
    },
  ];

  const actions = [
    {
      href: "/admin/orders",
      title: "Unpaid",
      body: overview ? String(overview.pendingUnpaidCount) : "—",
    },
    {
      href: "/admin/inventory",
      title: "Low stock",
      body: stockLoading ? "…" : String(stock?.lowStock ?? 0),
    },
    {
      href: "/admin/promos",
      title: "Soft window",
      body: analytics.weakest?.label ?? "—",
    },
    {
      href: "/admin/reports",
      title: "Reports",
      body: "Tables",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-3 md:space-y-3.5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-semibold tracking-[-0.04em] md:text-[30px]">
          Sales
        </h1>
        <div className="flex gap-1 rounded-full bg-[#f5f5f7] p-1 dark:bg-white/5">
          {periods.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={period === item.id ? "default" : "ghost"}
              className="rounded-full"
              onClick={() => setPeriod(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </header>

      <section className="overflow-hidden rounded-[24px] border border-black/[0.04] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617]">
        <div className="grid grid-cols-2 divide-x divide-y divide-black/[0.05] dark:divide-white/10 md:grid-cols-3 xl:grid-cols-6 xl:divide-y-0">
          {ribbon.map((stat) => (
            <div key={stat.label} className="px-3.5 py-3.5 md:px-4 md:py-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                  {stat.label}
                </p>
                {"alert" in stat && stat.alert ? (
                  <span className="rounded-full bg-[#ff9f0a]/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#9a5b00]">
                    Watch
                  </span>
                ) : null}
              </div>
              <p className="mt-1 truncate text-[18px] font-semibold tabular-nums tracking-tight md:text-[20px]">
                {stat.value}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[#6e6e73]">
                {stat.hint}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-[28px] border border-black/[0.04] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617]">
        <div className="grid xl:grid-cols-[1.35fr_1fr]">
          <div className="border-b border-black/[0.05] xl:border-b-0 xl:border-r dark:border-white/10">
            <SalesTrendChart
              items={report?.items ?? []}
              loading={isLoading}
              title="Revenue trend"
              subtitle={`${periodLabel} net sales and order count`}
              height={360}
              fillDays={period === "daily" ? 14 : false}
              flush
              hideLegend
              className="h-full"
            />
          </div>

          <div className="grid min-h-0 grid-rows-[auto_auto]">
            <div className="border-b border-black/[0.05] dark:border-white/10">
              <EarningsForecastChart
                points={projections.forecast}
                annualProjection={projections.annualTrendAdjusted}
                loading={isLoading}
                height={188}
                flush
                compact
              />
            </div>
            <div className="grid md:grid-cols-2">
              <div className="border-b border-black/[0.05] md:border-b-0 md:border-r dark:border-white/10">
                <ProfitEstimateChart
                  points={projections.profitSeries}
                  estimatedProfit={projections.estimatedProfit}
                  estimatedAnnualProfit={projections.estimatedAnnualProfit}
                  loading={isLoading}
                  height={168}
                  flush
                  compact
                />
              </div>
              <div>
                <SalesMomentumChart
                  points={projections.momentum}
                  decliningStreak={projections.decliningStreak}
                  softestDeclinePct={projections.softestDeclinePct}
                  loading={isLoading}
                  height={168}
                  flush
                  compact
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <OrdersVolumeChart items={report?.items ?? []} loading={isLoading} />
        <ChannelMixChart items={report?.items ?? []} loading={isLoading} />
        <SalesBreakdownChart
          items={report?.items ?? []}
          loading={isLoading}
        />
      </section>

      <section className="grid gap-3 xl:grid-cols-[1.05fr_0.95fr]">
        <aside className="flex min-h-0 flex-col overflow-hidden rounded-[28px] border border-black/[0.04] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617]">
          <div className="flex items-center gap-2 border-b border-black/[0.05] px-5 py-3.5 dark:border-white/10">
            <Lightbulb
              className="size-4 text-[var(--apple-blue)]"
              aria-hidden
            />
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight">
                Recommendations
              </h2>
              <p className="text-[12px] text-[#6e6e73]">
                Ranked for this window
              </p>
            </div>
          </div>
          <div className="flex-1 divide-y divide-black/[0.05] dark:divide-white/10">
            {analytics.insights.slice(0, 5).map((insight) => (
              <InsightRow key={insight.id} insight={insight} />
            ))}
          </div>
          <div className="grid grid-cols-4 border-t border-black/[0.05] dark:border-white/10">
            {actions.map((action, index) => (
              <Link
                key={action.href}
                href={action.href}
                className={cn(
                  "px-2 py-3 text-center transition hover:bg-[#f5f5f7] dark:hover:bg-white/[0.04]",
                  index < actions.length - 1 &&
                    "border-r border-black/[0.05] dark:border-white/10",
                )}
              >
                <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#86868b]">
                  {action.title}
                </p>
                <p className="mt-1 truncate text-[13px] font-semibold tracking-tight">
                  {action.body}
                </p>
              </Link>
            ))}
          </div>
        </aside>

        <TopCustomersChart
          customers={customers}
          loading={customersLoading}
          limit={8}
        />
      </section>
    </div>
  );
}

function InsightRow({ insight }: { insight: SalesInsight }) {
  const Icon =
    insight.tone === "watch"
      ? TriangleAlert
      : insight.tone === "positive"
        ? TrendingUp
        : insight.tone === "opportunity"
          ? Lightbulb
          : TrendingDown;

  return (
    <div className="px-5 py-3">
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
            insight.tone === "watch" && "bg-[#ff9f0a]/15 text-[#9a5b00]",
            insight.tone === "positive" && "bg-[#30d158]/15 text-[#0f7a32]",
            insight.tone === "opportunity" &&
              "bg-[#0071e3]/10 text-[var(--apple-blue)] dark:bg-[#2997ff]/10",
            insight.tone === "neutral" &&
              "bg-[#f5f5f7] text-[#86868b] dark:bg-white/[0.06]",
          )}
        >
          <Icon className="size-3.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold tracking-tight">
            {insight.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
            {insight.detail}
          </p>
          {insight.href && insight.action ? (
            <Link
              href={insight.href}
              className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium text-link hover:underline"
            >
              {insight.action}
              <ArrowUpRight className="size-3" aria-hidden />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
