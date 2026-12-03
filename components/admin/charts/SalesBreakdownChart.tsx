"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/format";
import type { SalesBucket } from "@/types/report";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import {
  chartColors,
  currencyTick,
  shortBucketLabel,
} from "./chartTheme";

type SalesBreakdownChartProps = {
  items: SalesBucket[];
  loading?: boolean;
};

export default function SalesBreakdownChart({
  items,
  loading,
}: SalesBreakdownChartProps) {
  const data = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        shortLabel: shortBucketLabel(item.label),
        kept: item.net,
      })),
    [items],
  );

  const totalGross = data.reduce((sum, item) => sum + item.gross, 0);
  const totalRefunded = data.reduce((sum, item) => sum + item.refunded, 0);
  const refundRate =
    totalGross > 0 ? Math.round((totalRefunded / totalGross) * 100) : 0;

  return (
    <ChartPanel
      title="Gross vs refunds"
      subtitle="Kept sales stacked above refunded volume"
      meta={
        !loading && data.length > 0 ? (
          <ChartMeta
            label="Refund rate"
            value={`${refundRate}%`}
            hint={`${formatPrice(totalRefunded)} refunded`}
            tone={refundRate >= 15 ? "down" : refundRate === 0 ? "up" : "flat"}
          />
        ) : null
      }
    >
      <div className="relative h-[280px] w-full shrink-0 overflow-hidden">
        {loading ? (
          <div className="h-full animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
            No paid sales in this window yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280} debounce={50}>
            <BarChart
              data={data}
              margin={{ top: 12, right: 8, left: 0, bottom: 0 }}
              barCategoryGap="28%"
            >
              <CartesianGrid
                stroke={chartColors.grid}
                vertical={false}
                strokeDasharray="4 8"
              />
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={currencyTick}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={58}
              />
              <Tooltip
                cursor={{ fill: "rgba(0, 113, 227, 0.06)" }}
                content={({ active, label, payload }) => {
                  const point = payload?.[0]?.payload as
                    | (SalesBucket & { shortLabel: string })
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label ?? point.label)}
                      rows={[
                        {
                          label: "Kept",
                          value: formatPrice(point.net),
                          color: chartColors.primary,
                        },
                        {
                          label: "Refunded",
                          value: formatPrice(point.refunded),
                          color: chartColors.danger,
                        },
                        {
                          label: "Gross",
                          value: formatPrice(point.gross),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar
                dataKey="kept"
                stackId="sales"
                fill={chartColors.primary}
                radius={[0, 0, 0, 0]}
                maxBarSize={34}
              />
              <Bar
                dataKey="refunded"
                stackId="sales"
                fill={chartColors.danger}
                radius={[8, 8, 0, 0]}
                maxBarSize={34}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
      {!loading && data.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-4 border-t border-black/[0.06] pt-4 text-[12px] text-[#6e6e73] dark:border-white/10 dark:text-[#a1a1a6]">
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: chartColors.primary }}
              aria-hidden
            />
            Kept (net)
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: chartColors.danger }}
              aria-hidden
            />
            Refunded
          </span>
        </div>
      ) : null}
    </ChartPanel>
  );
}
