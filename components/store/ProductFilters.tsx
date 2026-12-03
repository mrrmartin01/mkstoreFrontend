"use client";

import { useEffect, useMemo, useState } from "react";
import { colorToSwatch } from "@/lib/colorSwatch";
import { groupSizes } from "@/lib/facetSort";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/category";

type ProductFiltersProps = {
  categories: ProductCategory[];
  categoryCounts?: Record<string, number>;
  categoryImages?: Record<string, string | null>;
  sizes: string[];
  colors: string[];
  prices: number[];
  priceMinBound: number;
  priceMaxBound: number;
  categoryId: string;
  size: string;
  color: string;
  minPrice: string;
  maxPrice: string;
  hasFilters: boolean;
  onCategory: (id: string) => void;
  onSize: (value: string) => void;
  onColor: (value: string) => void;
  onPriceRange: (min: string, max: string) => void;
  onClear: () => void;
};

function money(value: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function ProductFilters({
  sizes,
  colors,
  priceMinBound,
  priceMaxBound,
  size,
  color,
  minPrice,
  maxPrice,
  hasFilters,
  onSize,
  onColor,
  onPriceRange,
  onClear,
}: ProductFiltersProps) {
  const boundMin = Math.floor(Number.isFinite(priceMinBound) ? priceMinBound : 0);
  const boundMax = Math.ceil(Number.isFinite(priceMaxBound) ? priceMaxBound : 300);
  const [draftMax, setDraftMax] = useState(
    maxPrice ? Number(maxPrice) : boundMax,
  );
  const [draftMin, setDraftMin] = useState(
    minPrice ? Number(minPrice) : boundMin,
  );

  useEffect(() => {
    setDraftMin(minPrice ? Number(minPrice) : boundMin);
    setDraftMax(maxPrice ? Number(maxPrice) : boundMax);
  }, [minPrice, maxPrice, boundMin, boundMax]);

  const sizeGroups = useMemo(() => groupSizes(sizes), [sizes]);
  const span = Math.max(1, boundMax - boundMin);
  const low = Math.min(Math.max(draftMin, boundMin), boundMax);
  const high = Math.min(Math.max(draftMax, low), boundMax);
  const fill = ((high - boundMin) / span) * 100;

  const commit = (nextMin: number, nextMax: number) => {
    const min = Math.min(nextMin, nextMax);
    const max = Math.max(nextMin, nextMax);
    onPriceRange(
      min <= boundMin ? "" : String(min),
      max >= boundMax ? "" : String(max),
    );
  };

  return (
    <aside className="lg:sticky lg:top-20 lg:self-start">
      <div className="flex items-center justify-between pb-4">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#86868b]">
          Refine
        </p>
        {hasFilters ? (
          <button
            type="button"
            className="text-[13px] text-[var(--apple-blue)]"
            onClick={onClear}
          >
            Clear
          </button>
        ) : null}
      </div>

      <div className="space-y-7">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[15px] font-semibold tracking-[-0.02em]">Price</p>
            <p className="text-[12px] tabular-nums text-[#86868b]">
              {money(low)} – {money(high)}
            </p>
          </div>
          <div className="relative h-8">
            <div className="absolute left-0 right-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#e8e8ed] dark:bg-[#2a2a2c]" />
            <div
              className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[var(--apple-blue)]"
              style={{ width: `${fill}%` }}
            />
            <input
              type="range"
              min={boundMin}
              max={boundMax}
              value={high}
              aria-label="Maximum price"
              className="price-slider"
              onChange={(e) => setDraftMax(Number(e.target.value))}
              onMouseUp={() => commit(low, high)}
              onTouchEnd={() => commit(low, high)}
              onKeyUp={() => commit(low, high)}
            />
          </div>
        </section>

        {sizeGroups.alpha.length > 0 && (
          <section>
            <p className="mb-3 text-[15px] font-semibold tracking-[-0.02em]">
              Size
            </p>
            <div className="flex flex-wrap gap-2">
              {sizeGroups.alpha.map((value) => {
                const active = size === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onSize(active ? "" : value)}
                    className={cn(
                      "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[13px] font-medium transition",
                      active
                        ? "bg-[var(--apple-blue)] text-white"
                        : "bg-white text-[#1d1d1f] ring-1 ring-black/[0.08] hover:bg-[#fafafa] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:ring-white/10",
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {sizeGroups.numeric.length > 0 && (
          <section>
            <p className="mb-3 text-[15px] font-semibold tracking-[-0.02em]">
              Numeric
            </p>
            <div className="flex max-h-28 flex-wrap content-start gap-2 overflow-y-auto">
              {sizeGroups.numeric.map((value) => {
                const active = size === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onSize(active ? "" : value)}
                    className={cn(
                      "flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[13px] font-medium transition",
                      active
                        ? "bg-[var(--apple-blue)] text-white"
                        : "bg-white text-[#1d1d1f] ring-1 ring-black/[0.08] hover:bg-[#fafafa] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:ring-white/10",
                    )}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {colors.length > 0 && (
          <section>
            <p className="mb-3 text-[15px] font-semibold tracking-[-0.02em]">
              Colour
            </p>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((value) => {
                const active = color === value;
                return (
                  <button
                    key={value}
                    type="button"
                    title={value}
                    aria-label={value}
                    aria-pressed={active}
                    onClick={() => onColor(active ? "" : value)}
                    className={cn(
                      "relative size-7 rounded-full transition",
                      active
                        ? "ring-2 ring-[var(--apple-blue)] ring-offset-2 ring-offset-[#fbfbfd] dark:ring-offset-black"
                        : "ring-1 ring-black/10 dark:ring-white/15",
                    )}
                    style={{ backgroundColor: colorToSwatch(value) }}
                  />
                );
              })}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
