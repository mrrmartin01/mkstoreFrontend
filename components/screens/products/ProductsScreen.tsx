"use client";

import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import ProductCard from "@/components/store/ProductCard";
import ProductFilters from "@/components/store/ProductFilters";
import MerchTabs from "@/components/store/MerchTabs";
import { useGetProducts, useGetProductFacets } from "@/hooks/products";
import { useGetCategories } from "@/hooks/categories";
import { formatPrice } from "@/lib/format";
import { isStorefrontName } from "@/lib/storefront";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

const merchTabs = [
  { id: "shop", label: "Shop" },
  { id: "newest", label: "New" },
  { id: "popular", label: "Best sellers" },
  { id: "deals", label: "Deals" },
];

type ShopFilters = {
  search: string;
  categoryId: string;
  size: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  sort: "" | "newest" | "popular";
  onSale: boolean;
};

function filtersFromSearch(params: URLSearchParams): ShopFilters {
  const sort = params.get("sort");
  return {
    search: params.get("search") ?? "",
    categoryId: params.get("categoryId") ?? "",
    size: params.get("size") ?? "",
    color: params.get("color") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    sort: sort === "popular" || sort === "newest" ? sort : "",
    onSale: params.get("onSale") === "true",
  };
}

function searchFromFilters(filters: ShopFilters) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.categoryId) params.set("categoryId", filters.categoryId);
  if (filters.size) params.set("size", filters.size);
  if (filters.color) params.set("color", filters.color);
  if (filters.minPrice) params.set("minPrice", filters.minPrice);
  if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.onSale) params.set("onSale", "true");
  return params.toString();
}

function titleFor(filters: ShopFilters) {
  if (filters.onSale) return "Deals.";
  if (filters.sort === "popular") return "Best sellers.";
  if (filters.sort === "newest") return "New.";
  return "Shop.";
}

function subtitleFor(filters: ShopFilters) {
  if (filters.onSale) return "Marked down. Same pieces.";
  if (filters.sort === "popular") return "What people are taking home.";
  if (filters.sort === "newest") return "Just landed in Accra.";
  return "Clothing from MK Store.";
}

export default function ProductsScreen() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<ShopFilters>(() =>
    filtersFromSearch(new URLSearchParams(searchParams.toString())),
  );
  const [searchDraft, setSearchDraft] = useState(filters.search);
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [seenProducts, setSeenProducts] = useState<Product[]>([]);
  const firstPaint = useRef(true);

  const { categories } = useGetCategories();
  const { facets } = useGetProductFacets();
  const { products, pagination, isLoading, isFetching } = useGetProducts({
    page,
    limit: 12,
    search: filters.search || undefined,
    categoryId: filters.categoryId || undefined,
    size: filters.size || undefined,
    color: filters.color || undefined,
    minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    sort: filters.sort || undefined,
    onSale: filters.onSale || undefined,
  });

  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const syncUrl = useCallback((next: ShopFilters) => {
    const qs = searchFromFilters(next);
    const href = qs ? `/products?${qs}` : "/products";
    window.history.replaceState(window.history.state, "", href);
  }, []);

  const applyFilters = useCallback((next: ShopFilters) => {
    if (searchFromFilters(filtersRef.current) === searchFromFilters(next)) {
      return;
    }
    startTransition(() => {
      setFilters(next);
      setSearchDraft(next.search);
      setPage(1);
    });
  }, []);

  const patchFilters = useCallback(
    (patch: Partial<ShopFilters>) => {
      const next = { ...filtersRef.current, ...patch };
      if (searchFromFilters(filtersRef.current) === searchFromFilters(next)) {
        return;
      }
      startTransition(() => {
        setFilters(next);
        setPage(1);
      });
      syncUrl(next);
    },
    [syncUrl],
  );

  // Shop nav links use Next router navigation. Local filter state only
  // initializes once, so sync when the router query changes. Read
  // window.location so we don't clobber in-page filters that were written with
  // replaceState (Next searchParams can lag behind that).
  const routerQuery = searchParams.toString();
  useEffect(() => {
    applyFilters(
      filtersFromSearch(new URLSearchParams(window.location.search)),
    );
  }, [routerQuery, applyFilters]);

  useEffect(() => {
    const onPopState = () => {
      applyFilters(
        filtersFromSearch(new URLSearchParams(window.location.search)),
      );
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [applyFilters]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      if (searchDraft === filters.search) return;
      patchFilters({ search: searchDraft.trim() });
    }, 280);
    return () => window.clearTimeout(handle);
  }, [searchDraft, filters.search, patchFilters]);

  const visibleCategories = useMemo(
    () =>
      categories.filter(
        (category) => category.isActive && isStorefrontName(category.name),
      ),
    [categories],
  );

  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          isStorefrontName(product.name) &&
          isStorefrontName(product.category?.name),
      ),
    [products],
  );

  useEffect(() => {
    if (isLoading && !visibleProducts.length) return;
    setSeenProducts(visibleProducts);
    firstPaint.current = false;
  }, [visibleProducts, isLoading]);

  const displayProducts =
    visibleProducts.length > 0
      ? visibleProducts
      : isFetching
        ? seenProducts
        : visibleProducts;

  const samplePrices = useMemo(() => {
    const fromPage = displayProducts.flatMap((product) =>
      product.variants?.length
        ? product.variants.filter((v) => v.isActive).map((v) => v.price)
        : [product.price],
    );
    if (fromPage.length) return fromPage;
    const min = facets?.minPrice ?? 25;
    const max = facets?.maxPrice ?? 270;
    return [min, (min + max) / 2, max];
  }, [displayProducts, facets?.minPrice, facets?.maxPrice]);

  const hasFilters = Boolean(
    filters.search ||
      filters.categoryId ||
      filters.size ||
      filters.color ||
      filters.minPrice ||
      filters.maxPrice,
  );

  const activeChips = useMemo(() => {
    const chips: Array<{
      key: string;
      label: string;
      clear: Partial<ShopFilters>;
    }> = [];
    if (filters.categoryId) {
      const name =
        visibleCategories.find((c) => c.id === filters.categoryId)?.name ??
        "Category";
      chips.push({
        key: "category",
        label: name,
        clear: { categoryId: "" },
      });
    }
    if (filters.size) {
      chips.push({
        key: "size",
        label: `Size ${filters.size}`,
        clear: { size: "" },
      });
    }
    if (filters.color) {
      chips.push({
        key: "color",
        label: filters.color,
        clear: { color: "" },
      });
    }
    if (filters.minPrice || filters.maxPrice) {
      chips.push({
        key: "price",
        label: `Up to ${formatPrice(Number(filters.maxPrice || facets?.maxPrice || 0))}`,
        clear: { minPrice: "", maxPrice: "" },
      });
    }
    if (filters.search) {
      chips.push({
        key: "search",
        label: `“${filters.search}”`,
        clear: { search: "" },
      });
    }
    return chips;
  }, [filters, visibleCategories, facets?.maxPrice]);

  const clearAll = () => {
    setSearchDraft("");
    patchFilters({
      search: "",
      categoryId: "",
      size: "",
      color: "",
      minPrice: "",
      maxPrice: "",
    });
  };

  const filterPanel = (
    <ProductFilters
      categories={visibleCategories}
      sizes={facets?.sizes ?? []}
      colors={facets?.colors ?? []}
      prices={samplePrices}
      priceMinBound={facets?.minPrice ?? 0}
      priceMaxBound={facets?.maxPrice ?? 300}
      categoryId={filters.categoryId}
      size={filters.size}
      color={filters.color}
      minPrice={filters.minPrice}
      maxPrice={filters.maxPrice}
      hasFilters={hasFilters}
      onCategory={(id) => patchFilters({ categoryId: id })}
      onSize={(value) => patchFilters({ size: value })}
      onColor={(value) => patchFilters({ color: value })}
      onPriceRange={(min, max) =>
        patchFilters({ minPrice: min, maxPrice: max })
      }
      onClear={clearAll}
    />
  );

  const totalLabel =
    isLoading && !displayProducts.length
      ? "Looking…"
      : `${pagination?.total ?? displayProducts.length} ${
          (pagination?.total ?? displayProducts.length) === 1
            ? "piece"
            : "pieces"
        }`;

  return (
    <div className="relative min-h-screen bg-[#f5f5f7] dark:bg-[#0b0b0c]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[280px] bg-[radial-gradient(ellipse_at_20%_0%,_rgba(0,113,227,0.1),_transparent_50%),radial-gradient(ellipse_at_80%_10%,_rgba(0,0,0,0.03),_transparent_40%)] dark:bg-[radial-gradient(ellipse_at_20%_0%,_rgba(41,151,255,0.14),_transparent_48%)]"
      />

      <div className="relative">
        <section className="mx-auto w-full max-w-[1280px] px-5 pt-5 md:px-8 md:pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-[28px] font-semibold leading-none tracking-[-0.04em] text-[#1d1d1f] dark:text-white md:text-[34px]">
                {titleFor(filters)}
              </h1>
              <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                {subtitleFor(filters)}
              </p>
            </div>

            <form
              className="relative w-full max-w-sm shrink-0"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                patchFilters({ search: searchDraft.trim() });
              }}
            >
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#86868b]"
                aria-hidden
              />
              <Input
                placeholder="Search pieces"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                className="h-10 rounded-full border-0 bg-white pl-10 pr-4 text-[14px] shadow-sm ring-1 ring-black/[0.06] focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] dark:bg-[#1c1c1e] dark:ring-white/10"
                aria-label="Search products"
              />
            </form>
          </div>

          <div className="mt-5 flex gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => patchFilters({ categoryId: "" })}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition",
                !filters.categoryId
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-white text-[#1d1d1f] ring-1 ring-black/[0.06] hover:bg-[#fafafa] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:ring-white/10",
              )}
            >
              All
            </button>
            {visibleCategories.map((category) => {
              const active = filters.categoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() =>
                    patchFilters({
                      categoryId: active ? "" : category.id,
                    })
                  }
                  className={cn(
                    "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition",
                    active
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-white text-[#1d1d1f] ring-1 ring-black/[0.06] hover:bg-[#fafafa] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:ring-white/10",
                  )}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1280px] px-5 py-4 md:px-8 md:py-5">
          <div className="grid items-start gap-6 lg:grid-cols-[184px_minmax(0,1fr)] xl:gap-10">
            <div className="hidden lg:block">{filterPanel}</div>

            <div className="min-w-0 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <MerchTabs
                  tabs={merchTabs}
                  value={
                    filters.onSale ? "deals" : filters.sort || "shop"
                  }
                  onChange={(id) => {
                    if (id === "deals")
                      patchFilters({ sort: "", onSale: true });
                    else if (id === "newest" || id === "popular")
                      patchFilters({ sort: id, onSale: false });
                    else patchFilters({ sort: "", onSale: false });
                  }}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium ring-1 ring-black/[0.06] lg:hidden dark:bg-[#1c1c1e] dark:ring-white/10"
                    onClick={() => setMobileFiltersOpen(true)}
                  >
                    <SlidersHorizontal className="size-3.5" aria-hidden />
                    Refine
                    {hasFilters ? (
                      <span className="rounded-full bg-[var(--apple-blue)] px-1.5 text-[10px] text-white">
                        {activeChips.length}
                      </span>
                    ) : null}
                  </button>
                  <p className="text-[13px] text-[#86868b]">
                    {totalLabel}
                    {isFetching && displayProducts.length > 0 ? (
                      <span className="ml-2">Updating…</span>
                    ) : null}
                  </p>
                </div>
              </div>

              {(activeChips.length > 0 || hasFilters) && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={() => {
                        if (chip.key === "search") setSearchDraft("");
                        patchFilters(chip.clear);
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[12px] ring-1 ring-black/[0.06] dark:bg-[#1d1d1f] dark:ring-white/10"
                    >
                      {chip.label}
                      <X className="size-3 opacity-50" aria-hidden />
                    </button>
                  ))}
                  {hasFilters ? (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-[12px] text-[var(--apple-blue)]"
                    >
                      Clear all
                    </button>
                  ) : null}
                </div>
              )}

              {isLoading && !displayProducts.length ? (
                <div className="grid gap-x-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <div className="aspect-[3/4] animate-pulse rounded-2xl bg-[#ececf0] dark:bg-[#1d1d1f]" />
                      <div className="h-4 w-2/3 animate-pulse rounded bg-[#ececf0] dark:bg-[#1d1d1f]" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-[#ececf0] dark:bg-[#1d1d1f]" />
                    </div>
                  ))}
                </div>
              ) : displayProducts.length === 0 ? (
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl bg-white text-center ring-1 ring-black/[0.04] dark:bg-[#1c1c1e] dark:ring-white/10">
                  <p className="text-[18px] font-semibold tracking-[-0.03em]">
                    Nothing here
                  </p>
                  <p className="mt-1 max-w-sm text-[14px] text-[#6e6e73]">
                    Adjust refine options or clear the search.
                  </p>
                  {hasFilters ? (
                    <button
                      type="button"
                      onClick={clearAll}
                      className="mt-5 text-[14px] text-[var(--apple-blue)]"
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>
              ) : (
                <div
                  className={cn(
                    "grid gap-x-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
                    isFetching && "opacity-60 transition-opacity duration-300",
                  )}
                >
                  {displayProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={firstPaint.current ? index : -1}
                    />
                  ))}
                </div>
              )}

              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-8 pt-4 text-[14px]">
                  <button
                    type="button"
                    className="text-[var(--apple-blue)] disabled:opacity-30"
                    disabled={!pagination.hasPreviousPage || isFetching}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </button>
                  <span className="tabular-nums text-[#86868b]">
                    {pagination.page} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    className="text-[var(--apple-blue)] disabled:opacity-30"
                    disabled={!pagination.hasNextPage || isFetching}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            aria-label="Close filters"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(100%,320px)] flex-col bg-[#fbfbfd] p-5 shadow-2xl dark:bg-black">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-[17px] font-semibold tracking-[-0.02em]">
                Refine
              </p>
              <button
                type="button"
                className="text-[14px] text-[var(--apple-blue)]"
                onClick={() => setMobileFiltersOpen(false)}
              >
                Done
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{filterPanel}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
