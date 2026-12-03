import type { ReportsOverview, SalesBucket, SalesPeriod } from "@/types/report";

/** Assumed contribution margin until COGS is tracked in the catalogue. */
export const ESTIMATED_PROFIT_MARGIN = 0.38;

export type ForecastPoint = {
  key: string;
  label: string;
  shortLabel: string;
  actual: number | null;
  projected: number | null;
  kind: "actual" | "forecast";
};

export type ProfitPoint = {
  key: string;
  label: string;
  shortLabel: string;
  net: number;
  profit: number;
  refunded: number;
};

export type MomentumPoint = {
  key: string;
  label: string;
  shortLabel: string;
  net: number;
  changePct: number | null;
  decline: boolean;
};

export type SalesProjections = {
  annualRunRate: number;
  annualTrendAdjusted: number;
  estimatedProfit: number;
  estimatedAnnualProfit: number;
  monthRunRate: number;
  avgPeriodNet: number;
  periodsPerYear: number;
  forecast: ForecastPoint[];
  profitSeries: ProfitPoint[];
  momentum: MomentumPoint[];
  decliningStreak: number;
  softestDeclinePct: number | null;
};

function shortLabel(label: string) {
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

function periodsPerYear(period: SalesPeriod) {
  if (period === "daily") return 365;
  if (period === "weekly") return 52;
  return 12;
}

function linearSlope(values: number[]) {
  const n = values.length;
  if (n < 2) return 0;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += i;
    sumY += values[i];
    sumXY += i * values[i];
    sumXX += i * i;
  }
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return 0;
  return (n * sumXY - sumX * sumY) / denom;
}

function forecastHorizon(period: SalesPeriod) {
  if (period === "daily") return 7;
  if (period === "weekly") return 4;
  return 3;
}

function nextLabel(period: SalesPeriod, lastKey: string, step: number) {
  if (period === "daily" && /^\d{4}-\d{2}-\d{2}$/.test(lastKey)) {
    const date = new Date(`${lastKey}T12:00:00.000Z`);
    date.setUTCDate(date.getUTCDate() + step);
    const key = date.toISOString().slice(0, 10);
    return { key, label: key };
  }
  if (period === "weekly") {
    return { key: `forecast-w${step}`, label: `+${step}w` };
  }
  return { key: `forecast-m${step}`, label: `+${step}m` };
}

export function buildSalesProjections(input: {
  items: SalesBucket[];
  period: SalesPeriod;
  overview?: ReportsOverview;
  margin?: number;
}): SalesProjections {
  const margin = input.margin ?? ESTIMATED_PROFIT_MARGIN;
  const items = input.items;
  const nets = items.map((item) => item.net);
  const avgPeriodNet =
    nets.length > 0 ? nets.reduce((sum, value) => sum + value, 0) / nets.length : 0;
  const perYear = periodsPerYear(input.period);
  const annualRunRate = avgPeriodNet * perYear;
  const slope = linearSlope(nets);
  const trendFactor = avgPeriodNet > 0 ? 1 + (slope * (perYear / 4)) / avgPeriodNet : 1;
  const annualTrendAdjusted = Math.max(0, annualRunRate * Math.max(0.5, Math.min(1.75, trendFactor)));

  const monthRunRate =
    input.overview?.monthSales && input.overview.monthSales > 0
      ? input.overview.monthSales * 12
      : annualRunRate;

  const windowNet = items.reduce((sum, item) => sum + item.net, 0);
  const estimatedProfit = windowNet * margin;
  const estimatedAnnualProfit =
    Math.max(annualTrendAdjusted, monthRunRate * 0.85) * margin;

  const horizon = forecastHorizon(input.period);
  const last = items[items.length - 1];
  const forecast: ForecastPoint[] = items.map((item) => ({
    key: item.key,
    label: item.label,
    shortLabel: shortLabel(item.label),
    actual: item.net,
    projected: item.net,
    kind: "actual",
  }));

  if (last && items.length > 0) {
    const bridge = forecast[forecast.length - 1];
    if (bridge) bridge.projected = last.net;

    for (let step = 1; step <= horizon; step += 1) {
      const next = nextLabel(input.period, last.key, step);
      const projected = Math.max(0, last.net + slope * step);
      forecast.push({
        key: next.key,
        label: next.label,
        shortLabel: shortLabel(next.label),
        actual: null,
        projected,
        kind: "forecast",
      });
    }
  }

  const profitSeries: ProfitPoint[] = items.map((item) => ({
    key: item.key,
    label: item.label,
    shortLabel: shortLabel(item.label),
    net: item.net,
    profit: item.net * margin,
    refunded: item.refunded,
  }));

  const momentum: MomentumPoint[] = items.map((item, index) => {
    const prev = index > 0 ? items[index - 1].net : null;
    const changePct =
      prev === null
        ? null
        : prev === 0
          ? item.net === 0
            ? 0
            : 100
          : ((item.net - prev) / Math.abs(prev)) * 100;
    return {
      key: item.key,
      label: item.label,
      shortLabel: shortLabel(item.label),
      net: item.net,
      changePct,
      decline: (changePct ?? 0) < 0,
    };
  });

  let decliningStreak = 0;
  for (let i = momentum.length - 1; i >= 0; i -= 1) {
    if (momentum[i].changePct !== null && (momentum[i].changePct as number) < 0) {
      decliningStreak += 1;
    } else {
      break;
    }
  }

  const declines = momentum
    .map((point) => point.changePct)
    .filter((value): value is number => value !== null && value < 0);
  const softestDeclinePct =
    declines.length > 0 ? Math.min(...declines) : null;

  return {
    annualRunRate: Math.max(annualRunRate, monthRunRate * 0.9),
    annualTrendAdjusted: Math.max(annualTrendAdjusted, monthRunRate * 0.85),
    estimatedProfit,
    estimatedAnnualProfit,
    monthRunRate,
    avgPeriodNet,
    periodsPerYear: perYear,
    forecast,
    profitSeries,
    momentum,
    decliningStreak,
    softestDeclinePct,
  };
}
