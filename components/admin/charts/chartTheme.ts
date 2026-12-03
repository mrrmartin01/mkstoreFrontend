import type { SalesBucket } from "@/types/report";

export const chartColors = {
  primary: "var(--apple-blue)",
  primarySoft: "color-mix(in srgb, var(--apple-blue) 18%, transparent)",
  secondary: "#86868b",
  tertiary: "#64d2ff",
  danger: "#ff453a",
  warning: "#ff9f0a",
  success: "#30d158",
  grid: "rgba(134, 134, 139, 0.2)",
  tick: "#86868b",
  ink: "#1d1d1f",
  muted: "#6e6e73",
};

export const currencyTick = (value: number) => {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `GH₵${(value / 1_000_000).toFixed(1)}m`;
  if (abs >= 1000) return `GH₵${(value / 1000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  return `GH₵${Number(value.toFixed(0))}`;
};

export function shortBucketLabel(label: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const date = new Date(`${label}T12:00:00.000Z`);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  }
  return label;
}

export function seriesDelta(values: number[]) {
  if (values.length < 2) return null;
  const mid = Math.floor(values.length / 2);
  const earlier = values.slice(0, mid);
  const later = values.slice(mid);
  const earlierAvg =
    earlier.reduce((sum, value) => sum + value, 0) / Math.max(earlier.length, 1);
  const laterAvg =
    later.reduce((sum, value) => sum + value, 0) / Math.max(later.length, 1);
  if (earlierAvg === 0) {
    return laterAvg === 0 ? 0 : 100;
  }
  return ((laterAvg - earlierAvg) / Math.abs(earlierAvg)) * 100;
}

export function formatDelta(percent: number | null) {
  if (percent === null || Number.isNaN(percent)) return null;
  const rounded = Math.round(percent);
  if (rounded === 0) return "Flat vs earlier period";
  return `${rounded > 0 ? "+" : ""}${rounded}% vs earlier period`;
}

/** Fill missing daily buckets so trend charts keep a stable 14-day frame. */
export function fillDailySalesBuckets(
  items: SalesBucket[],
  days = 14,
): SalesBucket[] {
  const byKey = new Map(items.map((item) => [item.key, item]));
  const end = new Date();
  end.setUTCHours(12, 0, 0, 0);
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const filled: SalesBucket[] = [];
  for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const key = cursor.toISOString().slice(0, 10);
    const existing = byKey.get(key);
    filled.push(
      existing ?? {
        key,
        label: key,
        gross: 0,
        refunded: 0,
        net: 0,
        count: 0,
        posCount: 0,
      },
    );
  }
  return filled;
}
