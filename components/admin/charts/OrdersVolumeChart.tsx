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
import type { SalesBucket } from "@/types/report";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors, shortBucketLabel } from "./chartTheme";

type OrdersVolumeChartProps = {
  items: SalesBucket[];
  loading?: boolean;
};

export default function OrdersVolumeChart({
  items,
  loading,
}: OrdersVolumeChartProps) {
  const data = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        shortLabel: shortBucketLabel(item.label),
        online: Math.max(item.count - item.posCount, 0),
        pos: item.posCount,
      })),
    [items],
  );

  const totalOrders = data.reduce((sum, item) => sum + item.count, 0);
  const totalPos = data.reduce((sum, item) => sum + item.pos, 0);

  return (
    <ChartPanel
      title="Order volume"
      subtitle="Paid tickets by channel over time"
      meta={
        !loading && data.length > 0 ? (
          <ChartMeta
            label="Paid orders"
            value={String(totalOrders)}
            hint={`${totalPos} POS · ${Math.max(totalOrders - totalPos, 0)} online`}
          />
        ) : null
      }
    >
      <div className="relative h-[280px] w-full shrink-0 overflow-hidden">
        {loading ? (
          <div className="h-full animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : data.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
            No paid orders in this window yet.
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
                allowDecimals={false}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={28}
              />
              <Tooltip
                cursor={{ fill: "rgba(0, 113, 227, 0.06)" }}
                content={({ active, label, payload }) => {
                  const point = payload?.[0]?.payload as
                    | (SalesBucket & { online: number; pos: number })
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label ?? point.label)}
                      rows={[
                        {
                          label: "Online",
                          value: String(point.online),
                          color: chartColors.primary,
                        },
                        {
                          label: "POS",
                          value: String(point.pos),
                          color: chartColors.tertiary,
                        },
                        {
                          label: "Total",
                          value: String(point.count),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar
                dataKey="online"
                stackId="orders"
                fill={chartColors.primary}
                maxBarSize={34}
                isAnimationActive={false}
              />
              <Bar
                dataKey="pos"
                stackId="orders"
                fill={chartColors.tertiary}
                radius={[8, 8, 0, 0]}
                maxBarSize={34}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
      {!loading && data.length > 0 ? (
        <div className="mt-4 flex shrink-0 flex-wrap gap-4 border-t border-black/[0.06] pt-4 text-[12px] text-[#6e6e73] dark:border-white/10 dark:text-[#a1a1a6]">
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: chartColors.primary }}
              aria-hidden
            />
            Online
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: chartColors.tertiary }}
              aria-hidden
            />
            POS
          </span>
        </div>
      ) : null}
    </ChartPanel>
  );
}
