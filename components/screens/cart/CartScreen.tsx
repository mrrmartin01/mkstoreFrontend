"use client";

import Link from "next/link";
import QtyStepper from "@/components/store/QtyStepper";
import { useGetCart, useCartMutations } from "@/hooks/cart";
import { useGetSettingsQuery } from "@/redux/services/store/storeApiSlice";
import { formatPrice } from "@/lib/format";

export default function CartScreen() {
  const { cart, isLoading } = useGetCart();
  const { handleUpdate, handleRemove, handleClear, isUpdating, isClearing } =
    useCartMutations();
  const { data: settings } = useGetSettingsQuery();

  if (isLoading) {
    return (
      <div className="maxContainer space-y-4 py-12">
        <div className="h-10 w-40 animate-pulse rounded-lg bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
        <div className="h-48 animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
      </div>
    );
  }

  const items = cart?.items ?? [];
  const deliveryFee = settings?.deliveryFee ?? 0;
  const taxPercent = settings?.taxPercent ?? 0;
  const vatPercent = settings?.vatPercent ?? 0;

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-14 text-center dark:border-white/5 md:py-16">
        <div className="maxContainer">
          <h1 className="text-[40px] font-semibold tracking-[-0.03em] md:text-[56px]">
            Bag.
          </h1>
          <p className="mt-2 text-[17px] text-[#6e6e73] dark:text-[#a1a1a6]">
            {cart?.itemCount ?? 0} item{(cart?.itemCount ?? 0) === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <div className="maxContainer space-y-10 py-12 md:py-16">
        {items.length === 0 ? (
          <div className="py-16 text-center">
            <p className="mb-6 text-[21px] text-[#6e6e73]">Your bag is empty.</p>
            <Link href="/products" className="text-[17px] text-link hover:underline">
              Continue shopping ›
            </Link>
          </div>
        ) : (
          <>
            <div className="flex justify-end">
              <button
                type="button"
                className="text-[14px] text-link hover:underline disabled:opacity-40"
                onClick={() => handleClear()}
                disabled={isClearing}
              >
                Clear bag
              </button>
            </div>

            <ul className="divide-y divide-black/[0.08] dark:divide-white/10">
              {items.map((item) => {
                const image =
                  item.variant.imageUrl ||
                  item.product.coverImageUrl ||
                  item.product.imageUrl;
                const optionLabel = [item.variant.color, item.variant.size]
                  .filter(Boolean)
                  .join(" / ");

                return (
                  <li
                    key={item.id}
                    className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/products/${item.productId}`}
                      className="size-[132px] shrink-0 overflow-hidden rounded-[24px] bg-[#f5f5f7] dark:bg-[#1d1d1f] md:size-[160px]"
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-[21px] font-semibold tracking-tight hover:text-link"
                      >
                        {item.product.name}
                      </Link>
                      {optionLabel && (
                        <p className="mt-1 text-[14px] text-[#6e6e73]">
                          {optionLabel}
                        </p>
                      )}
                      <p className="mt-1 text-[14px] text-[#6e6e73]">
                        {formatPrice(item.variant.price)}
                      </p>
                      <button
                        type="button"
                        className="mt-3 text-[14px] text-link hover:underline"
                        onClick={() => handleRemove(item.variantId)}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="flex items-center gap-6">
                      <QtyStepper
                        value={item.quantity}
                        min={1}
                        max={Math.max(item.variant.stock, item.quantity)}
                        disabled={isUpdating}
                        label={`Quantity for ${item.product.name}`}
                        onChange={(qty) => {
                          if (qty !== item.quantity) {
                            handleUpdate(item.variantId, qty);
                          }
                        }}
                      />
                      <p className="w-24 text-right text-[17px] font-semibold tabular-nums">
                        {formatPrice(item.lineTotal)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-col items-end gap-3 border-t border-black/[0.08] pt-10 dark:border-white/10">
              <p className="text-[21px] font-semibold tracking-tight">
                Subtotal{" "}
                <span className="tabular-nums">
                  {formatPrice(cart?.subtotal ?? 0)}
                </span>
              </p>
              <p className="max-w-sm text-right text-[13px] text-[#6e6e73]">
                Delivery {formatPrice(deliveryFee)}
                {taxPercent > 0 ? `, ${taxPercent}% tax` : ""}
                {vatPercent > 0 ? `, and ${vatPercent}% VAT` : ""}{" "}
                {taxPercent > 0 || vatPercent > 0 ? "are" : "is"} added on the
                server at checkout. You pay with Paystack next.
              </p>
              <Link
                href="/checkout"
                className="mt-3 inline-flex h-12 items-center rounded-full bg-[var(--apple-blue)] px-10 text-[17px] text-white hover:bg-[var(--apple-blue-hover)]"
              >
                Check Out
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
