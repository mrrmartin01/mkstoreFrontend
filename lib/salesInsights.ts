import { formatPrice } from "@/lib/format";
import type {
  CustomerReportRow,
  ReportsOverview,
  SalesBucket,
  SalesReport,
  StockReport,
} from "@/types/report";

export type SalesInsight = {
  id: string;
  tone: "opportunity" | "watch" | "positive" | "neutral";
  title: string;
  detail: string;
  href?: string;
  action?: string;
};

export type SalesAnalytics = {
  net: number;
  gross: number;
  refunded: number;
  orders: number;
  aov: number;
  refundRate: number;
  posShare: number;
  onlineShare: number;
  best: SalesBucket | null;
  weakest: SalesBucket | null;
  recentDeltaPct: number | null;
  insights: SalesInsight[];
};

function avg(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function deltaPct(values: number[]) {
  if (values.length < 4) return null;
  const mid = Math.floor(values.length / 2);
  const earlier = avg(values.slice(0, mid));
  const later = avg(values.slice(mid));
  if (earlier === 0) return later === 0 ? 0 : 100;
  return ((later - earlier) / Math.abs(earlier)) * 100;
}

export function buildSalesAnalytics(input: {
  report?: SalesReport;
  overview?: ReportsOverview;
  stock?: StockReport;
  customers: CustomerReportRow[];
}): SalesAnalytics {
  const items = input.report?.items ?? [];
  const totals = input.report?.totals ?? {
    gross: 0,
    refunded: 0,
    net: 0,
    count: 0,
  };
  const posOrders = items.reduce((sum, item) => sum + item.posCount, 0);
  const orders = totals.count;
  const posShare = orders > 0 ? (posOrders / orders) * 100 : 0;
  const onlineShare = Math.max(100 - posShare, 0);
  const aov = orders > 0 ? totals.net / orders : 0;
  const refundRate =
    totals.gross > 0 ? (totals.refunded / totals.gross) * 100 : 0;

  const activeBuckets = items.filter((item) => item.count > 0 || item.net > 0);
  const best =
    activeBuckets.length > 0
      ? activeBuckets.reduce((top, item) =>
          item.net > top.net ? item : top,
        )
      : null;
  const weakest =
    activeBuckets.length > 1
      ? activeBuckets.reduce((low, item) =>
          item.net < low.net ? item : low,
        )
      : null;

  const recentDeltaPct = deltaPct(items.map((item) => item.net));
  const insights: SalesInsight[] = [];

  if ((input.overview?.pendingUnpaidCount ?? 0) > 0) {
    insights.push({
      id: "unpaid",
      tone: "watch",
      title: "Unpaid orders are blocking revenue",
      detail: `${input.overview!.pendingUnpaidCount} unpaid order${
        input.overview!.pendingUnpaidCount === 1 ? "" : "s"
      } still need Paystack confirmation or follow-up.`,
      href: "/admin/orders",
      action: "Review unpaid orders",
    });
  }

  if (refundRate >= 12) {
    insights.push({
      id: "refunds",
      tone: "watch",
      title: "Refund rate is elevated",
      detail: `${Math.round(refundRate)}% of gross sales were refunded in this window (${formatPrice(totals.refunded)}). Check fulfilment quality and sizing notes.`,
      href: "/admin/orders",
      action: "Inspect refunded orders",
    });
  } else if (totals.refunded === 0 && totals.gross > 0) {
    insights.push({
      id: "refunds-clear",
      tone: "positive",
      title: "Refunds are under control",
      detail: "No refunds recorded in this window. Keep fulfilment and customer communication tight.",
    });
  }

  if (recentDeltaPct !== null && recentDeltaPct <= -15) {
    insights.push({
      id: "trend-down",
      tone: "opportunity",
      title: "Sales softened in the second half",
      detail: `Net sales are about ${Math.abs(Math.round(recentDeltaPct))}% lower than the earlier half of this window. A short promo or restock push can help recover momentum.`,
      href: "/admin/promos",
      action: "Create a promo",
    });
  } else if (recentDeltaPct !== null && recentDeltaPct >= 15) {
    insights.push({
      id: "trend-up",
      tone: "positive",
      title: "Momentum is improving",
      detail: `Later periods are about ${Math.round(recentDeltaPct)}% stronger than earlier ones. Protect bestsellers and avoid stockouts.`,
      href: "/admin/inventory",
      action: "Check inventory",
    });
  }

  if ((input.stock?.lowStock ?? 0) > 0 && totals.net > 0) {
    insights.push({
      id: "low-stock",
      tone: "opportunity",
      title: "Demand exists, but stock is thinning",
      detail: `${input.stock!.lowStock} variant${
        input.stock!.lowStock === 1 ? "" : "s"
      } are at or below the low-stock threshold. Replenish before the next sales spike.`,
      href: "/admin/inventory",
      action: "Restock low variants",
    });
  }

  if (posShare >= 70 && orders >= 5) {
    insights.push({
      id: "pos-heavy",
      tone: "neutral",
      title: "In-store is carrying most volume",
      detail: `${Math.round(posShare)}% of paid orders came from POS. Keep cashiers covered during peak hours and push online discovery for after-hours demand.`,
      href: "/admin/pos",
      action: "Open POS",
    });
  } else if (onlineShare >= 70 && orders >= 5) {
    insights.push({
      id: "online-heavy",
      tone: "opportunity",
      title: "Online is the growth engine",
      detail: `${Math.round(onlineShare)}% of paid orders are online. Improve fulfilment SLAs and featured merchandising to protect conversion.`,
      href: "/products",
      action: "Review storefront",
    });
  }

  const topCustomer = input.customers[0];
  const topSpendShare =
    topCustomer && totals.net > 0
      ? (topCustomer.totalSpent / totals.net) * 100
      : 0;
  if (topCustomer && topSpendShare >= 35) {
    insights.push({
      id: "customer-concentration",
      tone: "watch",
      title: "Revenue is concentrated",
      detail: `${topCustomer.name} accounts for about ${Math.round(topSpendShare)}% of tracked spend. Build retention offers and broaden acquisition.`,
      href: "/admin/promos",
      action: "Plan a retention offer",
    });
  } else if (input.customers.length >= 3 && aov > 0) {
    insights.push({
      id: "aov",
      tone: "opportunity",
      title: "Raise average order value",
      detail: `Current AOV is ${formatPrice(aov)}. Bundles, upsells at POS, and compare-at pricing can lift basket size without more traffic.`,
      href: "/admin/products",
      action: "Review catalogue pricing",
    });
  }

  if (best && best.net > 0) {
    insights.push({
      id: "best-day",
      tone: "positive",
      title: `Strongest period: ${best.label}`,
      detail: `${formatPrice(best.net)} net across ${best.count} paid order${
        best.count === 1 ? "" : "s"
      }. Replicate staffing, promos, or merchandising from that window.`,
    });
  }

  if (insights.length === 0) {
    insights.push({
      id: "steady",
      tone: "neutral",
      title: "No urgent sales alerts",
      detail:
        "Volume looks steady for this window. Keep watching unpaid orders, refunds, and low stock as leading indicators.",
      href: "/admin",
      action: "Back to dashboard",
    });
  }

  return {
    net: totals.net,
    gross: totals.gross,
    refunded: totals.refunded,
    orders,
    aov,
    refundRate,
    posShare,
    onlineShare,
    best,
    weakest,
    recentDeltaPct,
    insights: insights.slice(0, 6),
  };
}
