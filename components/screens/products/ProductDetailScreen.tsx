"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import QtyStepper from "@/components/store/QtyStepper";
import ProductCard from "@/components/store/ProductCard";
import { useGetProduct, useGetProducts } from "@/hooks/products";
import { useCartMutations } from "@/hooks/cart";
import { useAppSelector } from "@/redux/reduxHook";
import { formatPrice } from "@/lib/format";
import { salePercent } from "@/lib/productPrice";
import { colorToSwatch } from "@/lib/colorSwatch";
import { cn } from "@/lib/utils";
import type { ProductVariant } from "@/types/product";
import {
  useAddWishlistMutation,
  useCreateReviewMutation,
  useGetReviewsQuery,
  useGetWishlistQuery,
  useHideReviewMutation,
  useRemoveWishlistMutation,
} from "@/redux/services/store/storeApiSlice";
import { canAdministerUsers } from "@/types/user";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetailScreen({ id }: { id: string }) {
  const { product, isLoading, isError } = useGetProduct(id);
  const { products: related = [], isLoading: relatedLoading } = useGetProducts({
    page: 1,
    limit: 8,
    categoryId: product?.categoryId,
  });
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const user = useAppSelector((s) => s.auth.user);
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const { handleAdd, isAdding } = useCartMutations();
  const router = useRouter();
  const { toast } = useToast();
  const { data: reviews = [] } = useGetReviewsQuery(id);
  const { data: wishlist = [] } = useGetWishlistQuery(undefined, {
    skip: !isAuthenticated,
  });
  const [addWish] = useAddWishlistMutation();
  const [removeWish] = useRemoveWishlistMutation();
  const [createReview, reviewState] = useCreateReviewMutation();
  const [hideReview] = useHideReviewMutation();
  const [reviewBody, setReviewBody] = useState("");
  const [rating, setRating] = useState(5);
  const wished = wishlist.some((item) => item.productId === id);

  const activeVariants = useMemo(
    () => (product?.variants ?? []).filter((v) => v.isActive),
    [product],
  );

  useEffect(() => {
    if (!product || activeVariants.length === 0) return;
    const preferred =
      activeVariants.find((v) => v.stock > 0) ?? activeVariants[0];
    setSelectedColor(preferred.color);
    setSelectedSize(preferred.size);
    setQuantity(1);
  }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps


  const colors = useMemo(() => {
    const map = new Map<string, ProductVariant>();
    for (const v of activeVariants) {
      const key = v.color ?? "Default";
      if (!map.has(key)) map.set(key, v);
    }
    return Array.from(map.entries()).map(([label, sample]) => ({
      label: sample.color,
      key: label,
      imageUrl: sample.imageUrl,
      available: activeVariants.some(
        (v) => (v.color ?? "Default") === label && v.stock > 0,
      ),
    }));
  }, [activeVariants]);

  const sizesForColor = useMemo(() => {
    return activeVariants
      .filter((v) => (v.color ?? null) === selectedColor)
      .map((v) => ({
        size: v.size,
        stock: v.stock,
        price: v.price,
        id: v.id,
      }));
  }, [activeVariants, selectedColor]);

  const hasSizes = activeVariants.some((v) => v.size);

  const selectedVariant = useMemo(() => {
    return (
      activeVariants.find(
        (v) =>
          (v.color ?? null) === selectedColor &&
          (v.size ?? null) === selectedSize,
      ) ?? null
    );
  }, [activeVariants, selectedColor, selectedSize]);

  const displayImage =
    selectedVariant?.imageUrl ||
    product?.coverImageUrl ||
    product?.imageUrl ||
    null;

  const displayPrice = selectedVariant?.price ?? product?.price ?? 0;
  const priceRange = useMemo(() => {
    if (activeVariants.length === 0) return null;
    const prices = activeVariants.map((v) => v.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? null : { min, max };
  }, [activeVariants]);

  if (isLoading) {
    return (
      <div className="maxContainer py-16">
        <div className="aspect-square max-w-lg animate-pulse rounded-[32px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="maxContainer space-y-4 py-16 text-center">
        <p className="text-[#6e6e73]">Product not found.</p>
        <Link href="/products" className="text-link hover:underline">
          Back to Shop ›
        </Link>
      </div>
    );
  }

  const onColorSelect = (color: string | null) => {
    setSelectedColor(color);
    const sizes = activeVariants.filter((v) => (v.color ?? null) === color);
    const keepSize = sizes.find(
      (v) => (v.size ?? null) === selectedSize && v.stock > 0,
    );
    const fallback = sizes.find((v) => v.stock > 0) ?? sizes[0];
    setSelectedSize(keepSize?.size ?? fallback?.size ?? null);
    setQuantity(1);
  };

  const onAdd = async () => {
    if (!selectedVariant) return;
    await handleAdd(selectedVariant.id, quantity);
  };

  const onWish = async () => {
    if (!isAuthenticated) {
      router.push("/auth/signin");
      return;
    }
    if (wished) await removeWish(id);
    else await addWish(id);
  };

  const onReview = async () => {
    try {
      await createReview({ productId: id, rating, body: reviewBody || undefined }).unwrap();
      setReviewBody("");
      toast({ title: "Review published", variant: "success" });
    } catch (err) {
      const message =
        typeof err === "object" && err && "data" in err
          ? String((err as { data?: { message?: string } }).data?.message ?? "Could not save review")
          : "Could not save review";
      toast({ title: "Review not saved", description: message, variant: "error" });
    }
  };

  const outOfStock = !selectedVariant || selectedVariant.stock < 1;

  return (
    <div className="maxContainerWide py-10 md:py-16">
      <Link
        href="/products"
        className="mb-10 inline-block text-[14px] text-link hover:underline"
      >
        ‹ Shop
      </Link>

      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="space-y-4">
          <motion.div
            layout
            className="relative aspect-square overflow-hidden rounded-[32px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={displayImage ?? "empty"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
              >
                {displayImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={displayImage}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#86868b]">
                    <Package className="size-16 opacity-30" aria-hidden />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {colors.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {colors.map((c) => {
                const thumb =
                  c.imageUrl ||
                  product.coverImageUrl ||
                  product.imageUrl;
                const active = (c.label ?? null) === selectedColor;
                return (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => onColorSelect(c.label)}
                    className={cn(
                      "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition",
                      active
                        ? "ring-[var(--apple-blue)]"
                        : "ring-transparent hover:ring-black/20 dark:hover:ring-white/20",
                      !c.available && "opacity-40",
                    )}
                    aria-label={`Color ${c.key}`}
                    aria-pressed={active}
                  >
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span
                        className="block h-full w-full"
                        style={{ backgroundColor: colorToSwatch(c.label) }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center gap-6">
          <div>
            <h1 className="text-[40px] font-semibold leading-[1.1] tracking-[-0.03em] md:text-[48px]">
              {product.name}
            </h1>
            <p className="mt-3 text-[24px] font-normal tabular-nums tracking-tight">
              {selectedVariant?.compareAtPrice &&
              selectedVariant.compareAtPrice > displayPrice ? (
                <>
                  <span className="mr-3 text-[18px] text-[#86868b] line-through">
                    {formatPrice(selectedVariant.compareAtPrice)}
                  </span>
                  {formatPrice(displayPrice)}
                  {salePercent(displayPrice, selectedVariant.compareAtPrice) ? (
                    <span className="ml-3 text-[15px] text-[var(--apple-blue)]">
                      Save {salePercent(displayPrice, selectedVariant.compareAtPrice)}%
                    </span>
                  ) : null}
                </>
              ) : (
                formatPrice(displayPrice)
              )}
            </p>
            {priceRange && (
              <p className="mt-1 text-[14px] text-[#6e6e73]">
                From {formatPrice(priceRange.min)} –{" "}
                {formatPrice(priceRange.max)}
              </p>
            )}
          </div>

          <p className="max-w-md text-[17px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
            {product.description || "No description available."}
          </p>

          {colors.length > 0 && (
            <div className="space-y-3">
              <p className="text-[12px] font-medium uppercase tracking-wide text-[#6e6e73]">
                Color
                {selectedColor ? (
                  <span className="ml-2 normal-case tracking-normal text-foreground">
                    {selectedColor}
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => {
                  const active = (c.label ?? null) === selectedColor;
                  return (
                    <button
                      key={`swatch-${c.key}`}
                      type="button"
                      onClick={() => onColorSelect(c.label)}
                      title={c.key}
                      disabled={!c.available && colors.length > 1}
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full border-2 transition",
                        active
                          ? "border-[var(--apple-blue)]"
                          : "border-transparent ring-1 ring-black/10 dark:ring-white/15",
                        !c.available && "opacity-35",
                      )}
                      aria-label={c.key}
                      aria-pressed={active}
                    >
                      <span
                        className="size-6 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: colorToSwatch(c.label) }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasSizes && (
            <div className="space-y-3">
              <p className="text-[12px] font-medium uppercase tracking-wide text-[#6e6e73]">
                Size
                {selectedSize ? (
                  <span className="ml-2 normal-case tracking-normal text-foreground">
                    {selectedSize}
                  </span>
                ) : null}
              </p>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((s) => {
                  const active = (s.size ?? null) === selectedSize;
                  const unavailable = s.stock < 1;
                  return (
                    <button
                      key={`${s.id}-${s.size}`}
                      type="button"
                      disabled={unavailable}
                      onClick={() => {
                        setSelectedSize(s.size);
                        setQuantity(1);
                      }}
                      className={cn(
                        "min-w-[3rem] rounded-full px-4 py-2 text-[14px] transition",
                        active
                          ? "bg-foreground text-background"
                          : "bg-[#f5f5f7] text-foreground hover:bg-[#e8e8ed] dark:bg-[#1d1d1f] dark:hover:bg-[#2a2a2c]",
                        unavailable &&
                          "cursor-not-allowed line-through opacity-40",
                      )}
                    >
                      {s.size ?? "One size"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-[14px] text-[#6e6e73]">
            {outOfStock
              ? "Out of stock"
              : selectedVariant && selectedVariant.stock <= 5
                ? `Only ${selectedVariant.stock} left`
                : `${selectedVariant?.stock ?? 0} in stock`}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            <QtyStepper
              value={quantity}
              min={1}
              max={selectedVariant?.stock ?? 1}
              disabled={outOfStock}
              onChange={setQuantity}
              label="Quantity"
            />
            <Button
              size="lg"
              variant="apple"
              className="h-11 px-8"
              disabled={isAdding || outOfStock || !selectedVariant}
              onClick={onAdd}
            >
              {isAdding ? "Adding…" : "Add to Bag"}
            </Button>
            <button
              type="button"
              className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] text-[#1d1d1f] hover:bg-[#f5f5f7] dark:text-white dark:hover:bg-[#1d1d1f]"
              onClick={() => void onWish()}
            >
              <Heart className={cn("size-4", wished && "fill-current")} />
              {wished ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </div>

      <section className="mt-20 max-w-2xl">
        <h2 className="text-[28px] font-semibold tracking-[-0.025em]">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-[15px] text-[#6e6e73]">No published reviews yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-black/[0.08] dark:divide-white/10">
            {reviews.map((review) => (
              <li key={review.id} className="py-6 first:pt-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[17px] font-semibold">{review.authorName}</p>
                  <span className="text-[13px] tracking-wide text-[#86868b]" aria-label={`${review.rating} out of 5`}>
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </div>
                {review.body && (
                  <p className="mt-2 text-[15px] leading-relaxed text-[#6e6e73]">
                    {review.body}
                  </p>
                )}
                {canAdministerUsers(user?.role) && (
                  <button
                    type="button"
                    className="mt-3 text-[13px] text-link hover:underline"
                    onClick={() => void hideReview({ id: review.id, productId: id })}
                  >
                    Hide
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {isAuthenticated && (
          <div className="mt-8 space-y-3">
            <p className="text-[14px] text-[#6e6e73]">
              Reviews are only accepted after a paid or in-store purchase of this product.
            </p>
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  className={cn(
                    "text-[22px] leading-none",
                    n <= rating ? "text-[#1d1d1f] dark:text-white" : "text-[#d2d2d7]",
                  )}
                  onClick={() => setRating(n)}
                >
                  ★
                </button>
              ))}
            </div>
            <Input
              value={reviewBody}
              onChange={(e) => setReviewBody(e.target.value)}
              placeholder="Write a review (optional)"
              className="h-12 rounded-2xl border-0 bg-[#f5f5f7] shadow-none ring-1 ring-black/[0.06] focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] dark:bg-[#1d1d1f] dark:ring-white/10"
            />
            <Button
              type="button"
              variant="apple"
              disabled={reviewState.isLoading}
              onClick={() => void onReview()}
            >
              {reviewState.isLoading ? "Saving…" : "Submit review"}
            </Button>
          </div>
        )}
      </section>

      {product && (
        <section className="mt-20 border-t border-black/[0.08] pt-16 dark:border-white/10">
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] md:text-[32px]">
              You might also like
            </h2>
            <Link href="/products" className="text-[15px] text-link hover:underline">
              Shop all ›
            </Link>
          </div>
          {relatedLoading ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
                />
              ))}
            </div>
          ) : (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related
                .filter((item) => item.id !== product.id)
                .slice(0, 4)
                .map((item, index) => (
                  <ProductCard key={item.id} product={item} index={index} />
                ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
