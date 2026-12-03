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
import type { ForecastPoint } from "@/lib/salesProjections";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors, currencyTick } from "./chartTheme";

type EarningsForecastChartProps = {
  points: ForecastPoint[];
  annualProjection: number;
  loading?: boolean;
  height?: number;
  className?: string;
  flush?: boolean;
  compact?: boolean;
};

export default function EarningsForecastChart({
  points,
  annualProjection,
  loading,
  height = 260,
  className,
  flush = false,
  compact = false,
}: EarningsForecastChartProps) {
  const fillId = useId().replace(/:/g, "");
  const data = useMemo(() => points, [points]);
  const hasData = data.some(
    (point) => (point.actual ?? 0) > 0 || (point.projected ?? 0) > 0,
  );

  return (
    <ChartPanel
      title="Predicted earnings"
      subtitle="Actual sales plus short-range forecast · annual run-rate"
      className={className}
      flush={flush}
      compact={compact}
      meta={
        !loading && hasData ? (
          <ChartMeta
            label="Annual projection"
            value={formatPrice(annualProjection)}
            hint={compact ? undefined : "Trend-adjusted run-rate"}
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
            Not enough sales history to project yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={height} debounce={50}>
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id={`forecast-${fillId}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={chartColors.primary}
                    stopOpacity={0.28}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartColors.primary}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>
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
                    | ForecastPoint
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label)}
                      rows={[
                        ...(point.actual !== null
                          ? [
                              {
                                label: "Actual",
                                value: formatPrice(point.actual),
                                color: chartColors.primary,
                              },
                            ]
                          : []),
                        {
                          label:
                            point.kind === "forecast"
                              ? "Forecast"
                              : "Projected path",
                          value: formatPrice(point.projected ?? 0),
                          color: chartColors.tertiary,
                        },
                      ]}
                    />
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="projected"
                stroke="none"
                fill={`url(#forecast-${fillId})`}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="actual"
                stroke={chartColors.primary}
                strokeWidth={2.5}
                dot={false}
                connectNulls={false}
              />
              <Line
                type="monotone"
                dataKey="projected"
                stroke={chartColors.tertiary}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                connectNulls
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </ChartPanel>
  );
}
