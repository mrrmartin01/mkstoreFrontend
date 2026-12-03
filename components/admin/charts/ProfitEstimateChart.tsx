"use client";

import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/format";
import {
  ESTIMATED_PROFIT_MARGIN,
  type ProfitPoint,
} from "@/lib/salesProjections";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors, currencyTick } from "./chartTheme";

type ProfitEstimateChartProps = {
  points: ProfitPoint[];
  estimatedProfit: number;
  estimatedAnnualProfit: number;
  loading?: boolean;
  height?: number;
  className?: string;
  flush?: boolean;
  compact?: boolean;
};

export default function ProfitEstimateChart({
  points,
  estimatedProfit,
  estimatedAnnualProfit,
  loading,
  height = 260,
  className,
  flush = false,
  compact = false,
}: ProfitEstimateChartProps) {
  const data = useMemo(() => points, [points]);
  const hasData = data.some((point) => point.net > 0 || point.profit > 0);
  const marginPct = Math.round(ESTIMATED_PROFIT_MARGIN * 100);

  return (
    <ChartPanel
      title="Estimated profit"
      subtitle={`Modeled at ${marginPct}% contribution on net · until COGS is tracked`}
      className={className}
      flush={flush}
      compact={compact}
      meta={
        !loading && hasData ? (
          <ChartMeta
            label="Window profit"
            value={formatPrice(estimatedProfit)}
            hint={
              compact
                ? undefined
                : `${formatPrice(estimatedAnnualProfit)} / yr est.`
            }
          />
        ) : null
      }
    >
      <div
        className="shrink-0 overflow-hidden"
        style={{ height, maxHeight: height }}
      >
        {loading ? (
          <div className="h-full animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : !hasData ? (
          <div className="flex h-full items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
            No profit signal in this window.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={height} debounce={50}>
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid stroke={chartColors.grid} vertical={false} />
              <XAxis
                dataKey="shortLabel"
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                minTickGap={18}
              />
              <YAxis
                tickFormatter={currencyTick}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={52}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  const point = payload?.[0]?.payload as
                    | ProfitPoint
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label)}
                      rows={[
                        {
                          label: "Net sales",
                          value: formatPrice(point.net),
                          color: chartColors.secondary,
                        },
                        {
                          label: "Est. profit",
                          value: formatPrice(point.profit),
                          color: chartColors.success,
                        },
                        {
                          label: "Refunded",
                          value: formatPrice(point.refunded),
                          color: chartColors.danger,
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar
                dataKey="net"
                fill={chartColors.primarySoft}
                radius={[8, 8, 0, 0]}
                maxBarSize={28}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke={chartColors.success}
                strokeWidth={2.5}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </ChartPanel>
  );
}
