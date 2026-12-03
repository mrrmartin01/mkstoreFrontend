"use client";

import { formatPrice } from "@/lib/format";
import type { CustomerReportRow } from "@/types/report";
import ChartMeta from "./ChartMeta";
import ChartPanel from "./ChartPanel";
import { chartColors } from "./chartTheme";

type TopCustomersChartProps = {
  customers: CustomerReportRow[];
  loading?: boolean;
  limit?: number;
};

export default function TopCustomersChart({
  customers,
  loading,
  limit = 8,
}: TopCustomersChartProps) {
  const rows = customers.slice(0, limit);
  const topSpend = rows[0]?.totalSpent ?? 0;
  const totalSpend = rows.reduce((sum, row) => sum + row.totalSpent, 0);

  return (
    <ChartPanel
      title="Top customers"
      subtitle="Highest paid spend across the catalogue"
      meta={
        !loading && rows.length > 0 ? (
          <ChartMeta
            label="Top spender"
            value={formatPrice(topSpend)}
            hint={rows[0]?.name}
            tone="default"
          />
        ) : null
      }
    >
      <div className="space-y-2.5">
        {loading
          ? Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5"
              />
            ))
          : rows.length === 0
            ? (
                <div className="flex h-[220px] items-center justify-center rounded-2xl bg-[#f5f5f7] text-[13px] text-[#6e6e73] dark:bg-white/5">
                  No paid customers yet.
                </div>
              )
            : rows.map((customer, index) => {
                const share =
                  totalSpend > 0
                    ? Math.round((customer.totalSpent / totalSpend) * 100)
                    : 0;
                const width =
                  topSpend > 0
                    ? Math.max((customer.totalSpent / topSpend) * 100, 6)
                    : 0;
                return (
                  <div
                    key={customer.userId}
                    className="rounded-2xl bg-[#f5f5f7] px-4 py-3 dark:bg-white/[0.04]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-white text-[11px] font-semibold tabular-nums text-[#1d1d1f] dark:bg-white/10 dark:text-white">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {customer.name}
                            </p>
                            <p className="truncate text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                              {customer.email} · {customer.orderCount} order
                              {customer.orderCount === 1 ? "" : "s"}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[14px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                          {formatPrice(customer.totalSpent)}
                        </p>
                        <p className="text-[11px] text-[#86868b]">{share}% of top list</p>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${width}%`,
                          background:
                            index === 0
                              ? chartColors.primary
                              : chartColors.primarySoft,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
      </div>
    </ChartPanel>
  );
}
