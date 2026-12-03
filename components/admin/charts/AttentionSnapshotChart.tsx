"use client";

import Link from "next/link";
import type { ReportsOverview } from "@/types/report";
import ChartPanel from "./ChartPanel";
import { chartColors } from "./chartTheme";

type AttentionSnapshotChartProps = {
  overview?: ReportsOverview;
  loading?: boolean;
};

type AttentionRow = {
  key: string;
  label: string;
  detail: string;
  value: number;
  href: string;
  color: string;
  severity: "high" | "medium" | "ok";
};

export default function AttentionSnapshotChart({
  overview,
  loading,
}: AttentionSnapshotChartProps) {
  const rows: AttentionRow[] = overview
    ? [
        {
          key: "unpaid",
          label: "Unpaid orders",
          detail: "Waiting on Paystack or confirmation",
          value: overview.pendingUnpaidCount,
          href: "/admin/orders",
          color: chartColors.warning,
          severity: overview.pendingUnpaidCount > 0 ? "high" : "ok",
        },
        {
          key: "lowStock",
          label: "Low stock variants",
          detail: "Replenish before they sell out",
          value: overview.lowStockCount,
          href: "/admin/inventory",
          color: chartColors.danger,
          severity: overview.lowStockCount > 0 ? "high" : "ok",
        },
        {
          key: "pos",
          label: "POS sales today",
          detail: "In-store tickets completed today",
          value: overview.posSalesToday,
          href: "/admin/pos",
          color: chartColors.primary,
          severity: "ok",
        },
        {
          key: "paid",
          label: "Paid orders · 7 days",
          detail: "Successful online and POS payments",
          value: overview.paidOrderCount,
          href: "/admin/reports",
          color: chartColors.success,
          severity: "ok",
        },
      ]
    : [];

  const max = Math.max(...rows.map((row) => row.value), 1);
  const needsAttention = rows.filter((row) => row.severity === "high").length;

  return (
    <ChartPanel
      title="Needs attention"
      subtitle={
        needsAttention > 0
          ? `${needsAttention} area${needsAttention === 1 ? "" : "s"} need a look`
          : "Nothing urgent right now"
      }
    >
      <div className="space-y-3">
        {loading || !overview
          ? Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-[72px] animate-pulse rounded-2xl bg-[#f5f5f7] dark:bg-white/5"
              />
            ))
          : rows.map((row) => {
              const width = Math.max((row.value / max) * 100, row.value > 0 ? 8 : 0);
              return (
                <Link
                  key={row.key}
                  href={row.href}
                  className="block rounded-2xl bg-[#f5f5f7] px-4 py-3.5 transition hover:bg-[#ececf0] dark:bg-white/[0.04] dark:hover:bg-white/[0.07]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {row.label}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                        {row.detail}
                      </p>
                    </div>
                    <p className="text-[22px] font-semibold tabular-nums tracking-tight text-[#1d1d1f] dark:text-white">
                      {row.value}
                    </p>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${width}%`, background: row.color }}
                    />
                  </div>
                </Link>
              );
            })}
      </div>
    </ChartPanel>
  );
}
