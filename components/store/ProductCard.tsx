"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Package } from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { salePercent } from "@/lib/productPrice";
import { colorToSwatch } from "@/lib/colorSwatch";

type ProductCardProps = {
  product: Product;
  index?: number;
};

export default function ProductCard({
  product,
  index = 0,
}: ProductCardProps) {
  const image = product.coverImageUrl || product.imageUrl;
  const variants = (product.variants ?? []).filter((v) => v.isActive);
  const prices = variants.map((v) => v.price);
  const minPrice = prices.length ? Math.min(...prices) : product.price;
  const maxPrice = prices.length ? Math.max(...prices) : product.price;
  const hasRange = minPrice !== maxPrice;
  const colors = [
    ...new Set(variants.map((v) => v.color).filter(Boolean) as string[]),
  ];
  const outOfStock = product.isOutOfStock || product.stock < 1;
  const animateIn = index >= 0;
  const save = salePercent(minPrice, product.compareAtPrice);

  return (
    <motion.article
      initial={animateIn ? { opacity: 0, y: 18 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: animateIn ? 0.5 : 0,
        delay: animateIn ? Math.min(index * 0.04, 0.28) : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group"
    >
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#ececf0] dark:bg-[#1d1d1f]">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#c7c7cc]">
              <Package className="size-9 opacity-40" aria-hidden />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

          {outOfStock ? (
            <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              Out of stock
            </span>
          ) : product.isOnSale && save ? (
            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1d1d1f] shadow-sm backdrop-blur-sm">
              −{save}%
            </span>
          ) : null}
        </div>

        <div className="space-y-1.5 pt-3.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {product.name}
            </h3>
            {colors.length > 1 ? (
              <div className="mt-1 flex shrink-0 gap-1">
                {colors.slice(0, 4).map((swatch) => (
                  <span
                    key={swatch}
                    title={swatch}
                    className="size-2 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                    style={{ backgroundColor: colorToSwatch(swatch) }}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <p className="text-[14px] tabular-nums text-[#6e6e73]">
            {product.isOnSale && product.compareAtPrice ? (
              <>
                <span className="mr-2 line-through opacity-70">
                  {formatPrice(product.compareAtPrice)}
                </span>
                <span className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {hasRange ? `From ${formatPrice(minPrice)}` : formatPrice(minPrice)}
                </span>
              </>
            ) : hasRange ? (
              `From ${formatPrice(minPrice)}`
            ) : (
              formatPrice(minPrice)
            )}
          </p>
        </div>
      </Link>
    </motion.article>
  );
}
