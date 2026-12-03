"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  SalesBreakdownChart,
  SalesTrendChart,
  StockHealthChart,
  TopCustomersChart,
} from "@/components/admin/charts";
import {
  useGetCustomerReport,
  useGetReportsOverview,
  useGetSalesReport,
  useGetStockReport,
} from "@/hooks/reports";
import { formatPrice } from "@/lib/format";
import type { SalesPeriod } from "@/types/report";

const periods: Array<{ id: SalesPeriod; label: string }> = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
];

export default function AdminReportsScreen() {
  const [period, setPeriod] = useState<SalesPeriod>("daily");
  const { overview } = useGetReportsOverview();
  const { report, isLoading } = useGetSalesReport(period);
  const { stock, isLoading: stockLoading } = useGetStockReport();
  const { customers, isLoading: customersLoading } = useGetCustomerReport();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-[-0.03em]">
            Reports
          </h1>
          <p className="mt-1 max-w-2xl text-[15px] text-[#6e6e73]">
            Paid and refunded orders count as sales. Net is gross minus recorded
            refunds. All amounts in Ghana Cedis.
          </p>
        </div>
        <div className="flex gap-2 rounded-full bg-[#f5f5f7] p-1 dark:bg-white/5">
          {periods.map((item) => (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={period === item.id ? "default" : "ghost"}
              className="rounded-full"
              onClick={() => setPeriod(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {overview && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Today" value={formatPrice(overview.todaySales)} />
          <Stat label="Week" value={formatPrice(overview.weekSales)} />
          <Stat label="Month" value={formatPrice(overview.monthSales)} />
        </div>
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Sales</h2>
          {report ? (
            <p className="mt-1 text-sm text-[#6e6e73]">
              {formatPrice(report.totals.net)} net · {report.totals.count} paid
              orders · {formatPrice(report.totals.refunded)} refunded
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          <SalesTrendChart
            items={report?.items ?? []}
            loading={isLoading}
            subtitle={`${period[0].toUpperCase()}${period.slice(1)} net sales and order volume`}
          />
          <SalesBreakdownChart
            items={report?.items ?? []}
            loading={isLoading}
          />
        </div>

        <div className="overflow-x-auto rounded-[24px] border border-black/[0.06] dark:border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-black/[0.06] bg-[#f5f5f7]/80 dark:border-white/10 dark:bg-white/[0.03]">
              <tr>
                <th className="p-3.5 font-medium">Period</th>
                <th className="p-3.5 font-medium">Gross</th>
                <th className="p-3.5 font-medium">Refunded</th>
                <th className="p-3.5 font-medium">Net</th>
                <th className="p-3.5 font-medium">Orders</th>
                <th className="p-3.5 font-medium">POS</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-[#6e6e73]">
                    Loading…
                  </td>
                </tr>
              ) : !report || report.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-[#6e6e73]">
                    No paid sales in this window.
                  </td>
                </tr>
              ) : (
                report.items.map((item) => (
                  <tr
                    key={item.key}
                    className="border-b border-black/[0.04] last:border-0 dark:border-white/5"
                  >
                    <td className="p-3.5">{item.label}</td>
                    <td className="p-3.5 tabular-nums">
                      {formatPrice(item.gross)}
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {formatPrice(item.refunded)}
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {formatPrice(item.net)}
                    </td>
                    <td className="p-3.5 tabular-nums">{item.count}</td>
                    <td className="p-3.5 tabular-nums">{item.posCount}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">
          Catalogue and customers
        </h2>
        <div className="grid gap-4 xl:grid-cols-2">
          <StockHealthChart stock={stock} loading={stockLoading} />
          <TopCustomersChart
            customers={customers}
            loading={customersLoading}
          />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">Customer table</h2>
        <div className="overflow-x-auto rounded-[24px] border border-black/[0.06] dark:border-white/10">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-black/[0.06] bg-[#f5f5f7]/80 dark:border-white/10 dark:bg-white/[0.03]">
              <tr>
                <th className="p-3.5 font-medium">Customer</th>
                <th className="p-3.5 font-medium">Orders</th>
                <th className="p-3.5 font-medium">Spent</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-6 text-[#6e6e73]">
                    No paid customers yet.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr
                    key={customer.userId}
                    className="border-b border-black/[0.04] last:border-0 dark:border-white/5"
                  >
                    <td className="p-3.5">
                      <div>{customer.name}</div>
                      <div className="text-xs text-[#6e6e73]">
                        {customer.email}
                      </div>
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {customer.orderCount}
                    </td>
                    <td className="p-3.5 tabular-nums">
                      {formatPrice(customer.totalSpent)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[28px] border border-black/[0.04] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617]">
      <p className="text-[13px] text-[#6e6e73]">{label}</p>
      <p className="mt-2 text-[24px] font-semibold tabular-nums tracking-tight">
        {value}
      </p>
    </div>
  );
}
