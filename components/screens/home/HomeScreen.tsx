"use client";

import { useMemo } from "react";
import Link from "next/link";
import ProductCard from "@/components/store/ProductCard";
import HomeHeroSlider from "@/components/store/HomeHeroSlider";
import { useGetProducts } from "@/hooks/products";
import { useGetCategories } from "@/hooks/categories";
import { heroImageSrc, productImage } from "@/lib/productPrice";
import { isStorefrontName } from "@/lib/storefront";
import type { Product } from "@/types/product";

function SectionHeader({
  title,
  subtitle,
  href,
  linkLabel,
}: {
  title: string;
  subtitle?: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mb-10 flex flex-col items-start justify-between gap-3 sm:mb-12 sm:flex-row sm:items-end">
      <div>
        <h2 className="text-[28px] font-semibold tracking-[-0.025em] md:text-[36px]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-[15px] text-[#6e6e73] dark:text-[#a1a1a6] md:text-[17px]">
            {subtitle}
          </p>
        )}
      </div>
      <Link href={href} className="text-[15px] text-link hover:underline">
        {linkLabel} ›
      </Link>
    </div>
  );
}

function ProductGrid({
  products,
  loading,
}: {
  products: Product[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
          />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <p className="text-[15px] text-[#6e6e73]">Nothing in this collection yet.</p>
    );
  }

  return (
    <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
      {products.slice(0, 4).map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  );
}

export default function HomeScreen() {
  const { categories } = useGetCategories();
  const newest = useGetProducts({ page: 1, limit: 8, sort: "newest" });
  const popular = useGetProducts({ page: 1, limit: 8, sort: "popular" });
  const deals = useGetProducts({ page: 1, limit: 8, onSale: true });

  const storefrontOnly = (items: Product[]) =>
    items.filter(
      (item) =>
        isStorefrontName(item.name) && isStorefrontName(item.category?.name),
    );

  const arrivals = storefrontOnly(newest.products);
  const bestsellers = storefrontOnly(popular.products);
  const saleItems = storefrontOnly(deals.products);

  const heroSlides = useMemo(() => {
    const preferred = [
      "Wool Overcoat",
      "Utility Jacket",
      "Oversized Hoodie",
      "Linen Shirt",
      "Straight Denim",
    ];
    const pool = storefrontOnly([
      ...newest.products,
      ...popular.products,
      ...deals.products,
    ]).filter((p) => productImage(p));
    const byName = new Map(pool.map((p) => [p.name, p]));
    const picked: Product[] = [];
    for (const name of preferred) {
      const match = byName.get(name);
      if (match && !picked.some((p) => p.id === match.id)) picked.push(match);
    }
    for (const product of pool) {
      if (picked.length >= 5) break;
      if (!picked.some((p) => p.id === product.id)) picked.push(product);
    }
    return picked;
  }, [newest.products, popular.products, deals.products]);

  const storyCategories = categories.filter(
    (c) => c.isActive && isStorefrontName(c.name),
  );
  const imageForCategory = (categoryId: string) =>
    [...arrivals, ...bestsellers, ...saleItems].find(
      (p) => p.categoryId === categoryId && productImage(p),
    );

  return (
    <div>
      <HomeHeroSlider slides={heroSlides} />

      {storyCategories.length > 0 && (
        <section className="border-b border-black/[0.06] py-10 dark:border-white/10 md:py-12">
          <div className="maxContainerWide">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="text-[21px] font-semibold tracking-tight">
                Shop by category
              </h2>
              <Link href="/products" className="text-[14px] text-link hover:underline">
                All products ›
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {storyCategories.map((category) => {
                const cover = imageForCategory(category.id);
                const image = cover
                  ? heroImageSrc(productImage(cover), {
                      width: 900,
                      height: 1100,
                    })
                  : null;
                return (
                  <Link
                    key={category.id}
                    href={`/products?categoryId=${category.id}`}
                    className="group relative h-[220px] overflow-hidden rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f] md:h-[300px]"
                  >
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-[21px] font-semibold tracking-tight">
                        {category.name}
                      </p>
                      <p className="mt-1 text-[14px] text-white/80">Shop ›</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="bg-background py-14 md:py-20">
        <div className="maxContainerWide">
          <SectionHeader
            title="New arrivals."
            subtitle="Just in. Ready for the bag."
            href="/products?sort=newest"
            linkLabel="See all"
          />
          <ProductGrid products={arrivals} loading={newest.isLoading} />
        </div>
      </section>

      <section className="bg-[#f5f5f7] py-14 dark:bg-[#0b0b0c] md:py-20">
        <div className="maxContainerWide">
          <SectionHeader
            title="Best sellers."
            subtitle="What people actually take home."
            href="/products?sort=popular"
            linkLabel="See all"
          />
          <ProductGrid products={bestsellers} loading={popular.isLoading} />
        </div>
      </section>

      <section className="bg-background py-14 md:py-20">
        <div className="maxContainerWide">
          <SectionHeader
            title="Discounted items."
            subtitle="Marked down. Same pieces."
            href="/products?onSale=true"
            linkLabel="Shop deals"
          />
          <ProductGrid products={saleItems} loading={deals.isLoading} />
        </div>
      </section>

      <section className="border-t border-black/[0.06] py-16 text-center dark:border-white/10 md:py-20">
        <div className="maxContainer">
          <h2 className="text-[28px] font-semibold tracking-[-0.025em] md:text-[36px]">
            Need a hand?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">
            Sizing, delivery, or Paystack checkout - Help has the short version.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-8 text-[17px]">
            <Link href="/help" className="text-link hover:underline">
              Help ›
            </Link>
            <Link href="/shipping" className="text-link hover:underline">
              Shipping ›
            </Link>
            <Link href="/contact" className="text-link hover:underline">
              Contact ›
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
