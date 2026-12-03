"use client";

import Link from "next/link";
import RequireAuth from "@/components/auth/RequireAuth";
import ProductCard from "@/components/store/ProductCard";
import { useGetWishlistQuery } from "@/redux/services/store/storeApiSlice";

export default function WishlistPage() {
  return (
    <RequireAuth>
      <WishlistBody />
    </RequireAuth>
  );
}

function WishlistBody() {
  const { data = [], isLoading } = useGetWishlistQuery();

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-14 text-center dark:border-white/5 md:py-20">
        <h1 className="text-[40px] font-semibold tracking-[-0.03em] md:text-[56px]">
          Saved.
        </h1>
        <p className="mt-2 text-[17px] text-[#6e6e73] dark:text-[#a1a1a6] md:text-[19px]">
          {isLoading
            ? "Your pieces."
            : data.length === 0
              ? "Nothing here yet."
              : `${data.length} piece${data.length === 1 ? "" : "s"} waiting.`}
        </p>
      </section>

      <div className="maxContainerWide py-12 md:py-16">
        {isLoading ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
              />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-[19px] text-[#6e6e73]">
              Heart a piece in the shop and it lands here.
            </p>
            <Link
              href="/products"
              className="mt-4 inline-block text-[17px] text-link hover:underline"
            >
              Browse the shop ›
            </Link>
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {data.map((item, index) => (
              <ProductCard key={item.id} product={item.product} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
