"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { StockReport } from "@/types/report";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors } from "./chartTheme";

type StockHealthChartProps = {
  stock?: StockReport;
  loading?: boolean;
};

const fills = {
  inStock: chartColors.success,
  lowStock: chartColors.warning,
  outOfStock: chartColors.danger,
};

export default function StockHealthChart({
  stock,
  loading,
}: StockHealthChartProps) {
  const data = stock
    ? [
        { key: "inStock", name: "In stock", value: stock.inStock },
        { key: "lowStock", name: "Low stock", value: stock.lowStock },
        { key: "outOfStock", name: "Out of stock", value: stock.outOfStock },
      ]
    : [];

  const chartData = data.filter((row) => row.value > 0);
  const healthyPct =
    stock && stock.totalVariants > 0
      ? Math.round((stock.inStock / stock.totalVariants) * 100)
      : 0;
  const risk = stock ? stock.lowStock + stock.outOfStock : 0;

  return (
    <ChartPanel
      title="Stock health"
      subtitle={
        stock
          ? `${stock.totalUnits.toLocaleString("en-GH")} units across ${stock.totalVariants} variants`
          : "Variant availability"
      }
      meta={
        stock && !loading ? (
          <ChartMeta
            label="Healthy"
            value={`${healthyPct}%`}
            hint={
              risk > 0
                ? `${risk} variant${risk === 1 ? "" : "s"} need action`
                : "All variants healthy"
            }
            tone={healthyPct >= 80 ? "up" : healthyPct >= 50 ? "flat" : "down"}
          />
        ) : null
      }
    >
      <div className="w-full">
        {loading || !stock ? (
          <div className="h-[280px] animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : chartData.length === 0 ? (
          <div className="flex h-[220px] items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
            No active variants.
          </div>
        ) : (
          <div className="grid gap-4">
            <div className="relative mx-auto h-[200px] w-full max-w-[260px] overflow-hidden">
              <ResponsiveContainer width="100%" height={200} debounce={50}>
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={68}
                    outerRadius={96}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {chartData.map((entry) => (
                      <Cell
                        key={entry.key}
                        fill={fills[entry.key as keyof typeof fills]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      const point = payload?.[0]?.payload as
                        | { name: string; value: number; key: string }
                        | undefined;
                      if (!point || !stock) return null;
                      const pct = Math.round(
                        (point.value / Math.max(stock.totalVariants, 1)) * 100,
                      );
                      return (
                        <ChartTooltip
                          active={active}
                          label={point.name}
                          rows={[
                            {
                              label: "Variants",
                              value: String(point.value),
                              color: fills[point.key as keyof typeof fills],
                            },
                            {
                              label: "Share",
                              value: `${pct}%`,
                            },
                          ]}
                        />
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                  Healthy
                </p>
                <p className="text-[28px] font-semibold tabular-nums tracking-tight text-[#1d1d1f] dark:text-white">
                  {healthyPct}%
                </p>
              </div>
            </div>

            <ul className="space-y-2">
              {data.map((row) => {
                const pct = Math.round(
                  (row.value / Math.max(stock.totalVariants, 1)) * 100,
                );
                return (
                  <li
                    key={row.key}
                    className="rounded-2xl bg-[#f5f5f7] px-3.5 py-2.5 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[13px] text-[#1d1d1f] dark:text-[#f5f5f7]">
                        <span
                          className="size-2.5 rounded-full"
                          style={{
                            background: fills[row.key as keyof typeof fills],
                          }}
                          aria-hidden
                        />
                        {row.name}
                      </span>
                      <span className="text-[13px] font-semibold tabular-nums">
                        {row.value}
                        <span className="ml-1 font-normal text-[#86868b]">
                          · {pct}%
                        </span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </ChartPanel>
  );
}
