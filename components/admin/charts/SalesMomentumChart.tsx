"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPrice } from "@/lib/format";
import type { MomentumPoint } from "@/lib/salesProjections";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors } from "./chartTheme";

type SalesMomentumChartProps = {
  points: MomentumPoint[];
  decliningStreak: number;
  softestDeclinePct: number | null;
  loading?: boolean;
  height?: number;
  className?: string;
  flush?: boolean;
  compact?: boolean;
};

export default function SalesMomentumChart({
  points,
  decliningStreak,
  softestDeclinePct,
  loading,
  height = 260,
  className,
  flush = false,
  compact = false,
}: SalesMomentumChartProps) {
  const data = useMemo(
    () =>
      points
        .filter((point) => point.changePct !== null)
        .map((point) => ({
          ...point,
          changePct: point.changePct as number,
        })),
    [points],
  );

  const hasData = data.length > 0;
  const metaValue =
    decliningStreak > 0
      ? `${decliningStreak} down`
      : softestDeclinePct === null
        ? "Flat"
        : "Stable";

  return (
    <ChartPanel
      title="Sales decline & rebound"
      subtitle="Period-over-period change in net sales"
      className={className}
      flush={flush}
      compact={compact}
      meta={
        !loading && hasData ? (
          <ChartMeta
            label="Momentum"
            value={metaValue}
            hint={
              compact
                ? undefined
                : softestDeclinePct !== null
                  ? `Softest ${Math.round(softestDeclinePct)}%`
                  : "No declines yet"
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
            Need at least two periods to plot decline.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={height} debounce={50}>
            <BarChart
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
                tickFormatter={(value: number) => `${Math.round(value)}%`}
                tick={{ fill: chartColors.tick, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={42}
              />
              <ReferenceLine
                y={0}
                stroke={chartColors.secondary}
                strokeDasharray="3 3"
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  const point = payload?.[0]?.payload as
                    | (MomentumPoint & { changePct: number })
                    | undefined;
                  if (!point) return null;
                  return (
                    <ChartTooltip
                      active={active}
                      label={String(label)}
                      rows={[
                        {
                          label: "Change",
                          value: `${point.changePct > 0 ? "+" : ""}${Math.round(point.changePct)}%`,
                          color: point.decline
                            ? chartColors.danger
                            : chartColors.success,
                        },
                        {
                          label: "Net sales",
                          value: formatPrice(point.net),
                        },
                      ]}
                    />
                  );
                }}
              />
              <Bar dataKey="changePct" radius={[8, 8, 0, 0]} maxBarSize={28}>
                {data.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={
                      entry.decline ? chartColors.danger : chartColors.success
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </ChartPanel>
  );
}
