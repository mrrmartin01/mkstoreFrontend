export type SalesPeriod = "daily" | "weekly" | "monthly";

export type ReportsOverview = {
  todaySales: number;
  weekSales: number;
  monthSales: number;
  todayRefunds: number;
  paidOrderCount: number;
  pendingUnpaidCount: number;
  lowStockCount: number;
  posSalesToday: number;
};

export type SalesBucket = {
  key: string;
  label: string;
  gross: number;
  refunded: number;
  net: number;
  count: number;
  posCount: number;
};

export type SalesReport = {
  period: SalesPeriod;
  from: string;
  to: string;
  totals: {
    gross: number;
    refunded: number;
    net: number;
    count: number;
  };
  items: SalesBucket[];
};

export type StockReport = {
  lowStockThreshold: number;
  totalVariants: number;
  inStock: number;
  lowStock: number;
  outOfStock: number;
  totalUnits: number;
};

export type CustomerReportRow = {
  userId: string;
  name: string;
  email: string;
  orderCount: number;
  totalSpent: number;
};
