"use client";

import { useId, useMemo } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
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
  fillDailySalesBuckets,
  formatDelta,
  seriesDelta,
  shortBucketLabel,
} from "./chartTheme";

type SalesTrendChartProps = {
  items: SalesBucket[];
  loading?: boolean;
  title?: string;
  subtitle?: string;
  height?: number;
  fillDays?: number | false;
  className?: string;
  flush?: boolean;
  compact?: boolean;
  hideLegend?: boolean;
};

export default function SalesTrendChart({
  items,
  loading,
  title = "Sales trend",
  subtitle = "Net paid sales and order volume",
  height = 300,
  fillDays = false,
  className,
  flush = false,
  compact = false,
  hideLegend = false,
}: SalesTrendChartProps) {
  const fillId = useId().replace(/:/g, "");
  const data = useMemo(() => {
    const source =
      fillDays && items.every((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.key))
        ? fillDailySalesBuckets(items, fillDays)
        : items;
    return source.map((item) => ({
      ...item,
      shortLabel: shortBucketLabel(item.label),
      onlineCount: Math.max(item.count - item.posCount, 0),
    }));
  }, [items, fillDays]);

  const totalNet = data.reduce((sum, item) => sum + item.net, 0);
  const totalOrders = data.reduce((sum, item) => sum + item.count, 0);
  const delta = seriesDelta(data.map((item) => item.net));
  const deltaLabel = formatDelta(delta);
  const tone =
    delta === null ? "default" : delta > 2 ? "up" : delta < -2 ? "down" : "flat";

  return (
    <ChartPanel
      title={title}
      subtitle={subtitle}
      className={className ?? "shrink-0"}
      flush={flush}
      compact={compact}
      meta={
        !loading && data.length > 0 ? (
          <ChartMeta
            label="Net in window"
            value={formatPrice(totalNet)}
            hint={
              deltaLabel
                ? `${deltaLabel} · ${totalOrders} orders`
                : `${totalOrders} orders`
            }
            tone={tone}
          />
        ) : null
      }
    >
      <div
        className="relative w-full shrink-0 overflow-hidden"
        style={{ height, maxHeight: height }}
      >
        {loading ? (
          <div className="h-full animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : data.length === 0 ? (
          <EmptyState message="No paid sales in this window yet." />
        ) : (
          <ResponsiveContainer width="100%" height={height} debounce={50}>
            <ComposedChart
              data={data}
              margin={{ top: 12, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartColors.primary}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartColors.primary}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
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
                minTickGap={28}
                interval="preserveStartEnd"
              />
              <YAxis
                yAxisId="money"
                tickFormatter={currencyTick}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={54}
                domain={[0, "auto"]}
              />
              <YAxis
                yAxisId="orders"
                orientation="right"
                allowDecimals={false}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={28}
                domain={[0, "auto"]}
              />
              <Tooltip
                cursor={{ stroke: chartColors.primary, strokeOpacity: 0.2 }}
                content={({ active, label, payload }) => {
                  const point = payload?.[0]?.payload as
                    | (SalesBucket & {
                        onlineCount: number;
                        shortLabel: string;
                      })
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label ?? point.label)}
                      rows={[
                        {
                          label: "Net",
                          value: formatPrice(point.net),
                          color: chartColors.primary,
                        },
                        {
                          label: "Orders",
                          value: String(point.count),
                          color: chartColors.tertiary,
                        },
                        {
                          label: "POS",
                          value: String(point.posCount),
                        },
                        {
                          label: "Online",
                          value: String(point.onlineCount),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Area
                yAxisId="money"
                type="monotone"
                dataKey="net"
                stroke={chartColors.primary}
                strokeWidth={2.5}
                fill={`url(#${fillId})`}
                dot={false}
                isAnimationActive={false}
                activeDot={{
                  r: 4,
                  strokeWidth: 2,
                  stroke: "#fff",
                  fill: chartColors.primary,
                }}
              />
              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="count"
                stroke={chartColors.tertiary}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 3 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
      {!loading && data.length > 0 && !hideLegend ? (
        <div className="mt-4 flex shrink-0 flex-wrap gap-4 border-t border-black/[0.06] pt-4 text-[12px] text-[#6e6e73] dark:border-white/10 dark:text-[#a1a1a6]">
          <LegendDot color={chartColors.primary} label="Net sales (GHS)" />
          <LegendDot color={chartColors.tertiary} label="Orders" />
        </div>
      ) : null}
    </ChartPanel>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="size-2.5 rounded-full"
        style={{ background: color }}
        aria-hidden
      />
      {label}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
      {message}
    </div>
  );
}
