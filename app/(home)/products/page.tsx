import { Suspense } from "react";
import ProductsScreen from "@/components/screens/products/ProductsScreen";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="maxContainer py-16">
          <div className="h-10 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[4/5] animate-pulse rounded-2xl bg-muted"
              />
            ))}
          </div>
        </div>
      }
    >
      <ProductsScreen />
    </Suspense>
  );
}
