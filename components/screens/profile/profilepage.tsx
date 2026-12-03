"use client";

import Link from "next/link";
import { useAppSelector } from "@/redux/reduxHook";
import { useGetWishlistQuery } from "@/redux/services/store/storeApiSlice";
import { useGetCart } from "@/hooks/cart";
import { useGetOrders } from "@/hooks/orders";
import { formatPrice } from "@/lib/format";
import { productImage } from "@/lib/productPrice";
import {
  orderHeadline,
  orderItemImage,
  orderNeedsPayment,
  orderStory,
  storyClass,
} from "@/lib/orderUi";
import { isStaffRole, staffHomePath, type UserRole } from "@/types/user";
import { cn } from "@/lib/utils";

function roleLabel(role: UserRole): string | null {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "SALES_MANAGER":
      return "Sales manager";
    case "CASHIER":
      return "Cashier";
    default:
      return null;
  }
}

function memberSince(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function ProfilePagePreview({ me = false }: { me?: boolean }) {
  const { user, isLoading, isAuthenticated } = useAppSelector((s) => s.auth);
  const { orders, isLoading: ordersLoading } = useGetOrders({ page: 1, limit: 40 });
  const { cart } = useGetCart();
  const { data: saved = [], isLoading: savedLoading } = useGetWishlistQuery(
    undefined,
    { skip: !isAuthenticated },
  );

  if (isLoading) {
    return (
      <div className="maxContainer space-y-6 py-16">
        <div className="mx-auto h-12 w-48 animate-pulse rounded bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
        <div className="h-40 animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="maxContainer space-y-4 py-24 text-center">
        <h1 className="text-[40px] font-semibold tracking-[-0.03em]">Account.</h1>
        <p className="text-[17px] text-[#6e6e73]">
          Sign in to see orders, saved items, and your bag.
        </p>
        <Link href="/auth/signin" className="inline-block text-[17px] text-link hover:underline">
          Sign in ›
        </Link>
      </div>
    );
  }

  const mine = orders.filter((order) => order.userId === user.id);
  const unpaid = mine.filter(orderNeedsPayment);
  const latest = mine.slice(0, 2);
  const bagCount = cart?.itemCount ?? 0;
  const staffRole = roleLabel(user.role);
  const first = (user.firstName || user.fullName.split(" ")[0]).trim();

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-16 text-center dark:border-white/5 md:py-20">
        <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-[#86868b]">
          {me ? "Your MK Account" : "MK Account"}
        </p>
        <h1 className="mt-3 text-[48px] font-semibold tracking-[-0.035em] md:text-[64px]">
          {first}.
        </h1>
        <p className="mt-2 text-[17px] text-[#6e6e73] dark:text-[#a1a1a6]">
          {user.email}
          {staffRole ? ` · ${staffRole}` : ""}
        </p>
      </section>

      <div className="maxContainer space-y-16 py-12 md:py-20">
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/orders",
              label: "Orders",
              value: ordersLoading ? "-" : String(mine.length),
            },
            {
              href: "/orders",
              label: unpaid.length ? "Paystack due" : "Payments",
              value: ordersLoading ? "-" : unpaid.length ? String(unpaid.length) : "Settled",
            },
            {
              href: "/wishlist",
              label: "Saved",
              value: savedLoading ? "-" : String(saved.length),
            },
            {
              href: "/cart",
              label: "Bag",
              value: String(bagCount),
            },
          ].map((tile) => (
            <Link
              key={tile.label}
              href={tile.href}
              className="rounded-[24px] bg-[#f5f5f7] px-6 py-6 transition hover:bg-[#ececf0] dark:bg-[#1d1d1f] dark:hover:bg-[#27272a]"
            >
              <p className="text-[13px] text-[#6e6e73]">{tile.label}</p>
              <p className="mt-2 text-[28px] font-semibold tracking-tight">
                {tile.value}
              </p>
            </Link>
          ))}
        </section>

        <section>
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] font-semibold tracking-[-0.025em] md:text-[32px]">
                Latest orders
              </h2>
              <p className="mt-1 text-[15px] text-[#6e6e73]">
                {unpaid.length > 0
                  ? `${unpaid.length} waiting for Paystack.`
                  : "Your purchase history, in one place."}
              </p>
            </div>
            <Link href="/orders" className="text-[15px] text-link hover:underline">
              All orders ›
            </Link>
          </div>

          {ordersLoading ? (
            <div className="h-36 animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
          ) : latest.length === 0 ? (
            <p className="text-[17px] text-[#6e6e73]">
              Nothing ordered yet.{" "}
              <Link href="/products" className="text-link hover:underline">
                Start shopping ›
              </Link>
            </p>
          ) : (
            <ul className="divide-y divide-black/[0.08] dark:divide-white/10">
              {latest.map((order) => {
                const cover = order.items[0];
                const image = cover ? orderItemImage(cover) : null;
                const unpaidOrder = orderNeedsPayment(order);
                return (
                  <li key={order.id} className="py-8 first:pt-0">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                      <Link
                        href={`/orders/${order.id}`}
                        className="size-[112px] shrink-0 overflow-hidden rounded-[24px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
                      >
                        {image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-[15px] font-medium", storyClass(order))}>
                          {orderStory(order)}
                        </p>
                        <Link
                          href={`/orders/${order.id}`}
                          className="mt-1 block text-[21px] font-semibold tracking-tight hover:text-link"
                        >
                          {orderHeadline(order)}
                        </Link>
                        <p className="mt-1 text-[14px] text-[#6e6e73]">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-[17px] text-link hover:underline"
                      >
                        {unpaidOrder ? "Pay with Paystack ›" : "View order ›"}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] md:text-[32px]">
              Saved items
            </h2>
            <Link href="/wishlist" className="text-[15px] text-link hover:underline">
              See all ›
            </Link>
          </div>
          {savedLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-[24px] bg-[#f5f5f7] dark:bg-[#1d1d1f]"
                />
              ))}
            </div>
          ) : saved.length === 0 ? (
            <p className="text-[17px] text-[#6e6e73]">
              Heart a piece in the shop and it lands here.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {saved.slice(0, 4).map((item) => {
                const image = productImage(item.product);
                return (
                  <Link
                    key={item.id}
                    href={`/products/${item.productId}`}
                    className="group"
                  >
                    <div className="aspect-square overflow-hidden rounded-[24px] bg-[#f5f5f7] dark:bg-[#1d1d1f]">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={item.product.name}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : null}
                    </div>
                    <p className="mt-3 text-[15px] font-semibold tracking-tight">
                      {item.product.name}
                    </p>
                    <p className="text-[13px] text-[#6e6e73]">
                      {formatPrice(item.product.price)}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="grid gap-10 border-t border-black/[0.08] pt-12 dark:border-white/10 md:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-[21px] font-semibold tracking-tight">Details</h2>
            <dl className="mt-5 space-y-4 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e6e73]">Name</dt>
                <dd>{user.fullName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e6e73]">Email</dt>
                <dd className="text-right">{user.email}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6e6e73]">Member since</dt>
                <dd>{memberSince(user.createdAt)}</dd>
              </div>
              {staffRole && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6e6e73]">Staff</dt>
                  <dd>{staffRole}</dd>
                </div>
              )}
            </dl>
          </div>
          <div>
            <h2 className="text-[21px] font-semibold tracking-tight">More</h2>
            <ul className="mt-5 space-y-4 text-[17px]">
              <li>
                <Link href="/help" className="text-link hover:underline">
                  Help ›
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-link hover:underline">
                  Shipping ›
                </Link>
              </li>
              {isStaffRole(user.role) && (
                <li>
                  <Link
                    href={staffHomePath(user.role)}
                    className="text-link hover:underline"
                  >
                    Dashboard ›
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
