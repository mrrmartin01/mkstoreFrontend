"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { SalesBucket } from "@/types/report";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import ChartTooltip from "./ChartTooltip";
import { chartColors } from "./chartTheme";

type ChannelMixChartProps = {
  items: SalesBucket[];
  loading?: boolean;
};

export default function ChannelMixChart({
  items,
  loading,
}: ChannelMixChartProps) {
  const { pos, online, total } = useMemo(() => {
    const posCount = items.reduce((sum, item) => sum + item.posCount, 0);
    const orderCount = items.reduce((sum, item) => sum + item.count, 0);
    const onlineCount = Math.max(orderCount - posCount, 0);
    return { pos: posCount, online: onlineCount, total: orderCount };
  }, [items]);

  const data = [
    { key: "online", name: "Online", value: online, color: chartColors.primary },
    { key: "pos", name: "POS", value: pos, color: chartColors.tertiary },
  ].filter((row) => row.value > 0);

  const onlineShare = total > 0 ? Math.round((online / total) * 100) : 0;

  return (
    <ChartPanel
      title="Channel mix"
      subtitle="Paid orders in this sales window"
      meta={
        !loading && total > 0 ? (
          <ChartMeta
            label="Online share"
            value={`${onlineShare}%`}
            hint={`${total} paid order${total === 1 ? "" : "s"}`}
          />
        ) : null
      }
    >
      <div className="h-[220px] shrink-0 overflow-hidden">
        {loading ? (
          <div className="h-full animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5" />
        ) : total === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
            No paid orders yet.
          </div>
        ) : (
          <div className="grid h-full grid-cols-[1fr_0.85fr] items-center gap-3">
            <div className="relative h-[200px] min-w-0">
              <ResponsiveContainer width="100%" height={200} debounce={50}>
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {data.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      const point = payload?.[0]?.payload as
                        | { name: string; value: number; color: string }
                        | undefined;
                      if (!point) return null;
                      const share = Math.round((point.value / total) * 100);
                      return (
                        <ChartTooltip
                          active={active}
                          label={point.name}
                          rows={[
                            {
                              label: "Orders",
                              value: String(point.value),
                              color: point.color,
                            },
                            { label: "Share", value: `${share}%` },
                          ]}
                        />
                      );
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
                  Orders
                </p>
                <p className="text-[24px] font-semibold tabular-nums tracking-tight">
                  {total}
                </p>
              </div>
            </div>
            <ul className="space-y-2.5 pr-1">
              {data.map((row) => {
                const share = Math.round((row.value / total) * 100);
                return (
                  <li
                    key={row.key}
                    className="rounded-2xl bg-[#f5f5f7] px-3 py-2.5 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="flex items-center gap-2 font-medium">
                        <span
                          className="size-2 rounded-full"
                          style={{ background: row.color }}
                          aria-hidden
                        />
                        {row.name}
                      </span>
                      <span className="tabular-nums text-[#6e6e73]">
                        {share}%
                      </span>
                    </div>
                    <p className="mt-1 text-[16px] font-semibold tabular-nums">
                      {row.value}
                    </p>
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
