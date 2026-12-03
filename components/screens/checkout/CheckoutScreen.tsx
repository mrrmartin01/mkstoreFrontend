"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useGetCart } from "@/hooks/cart";
import { useOrderMutations } from "@/hooks/orders";
import { useGetSettingsQuery } from "@/redux/services/store/storeApiSlice";
import { useAppSelector } from "@/redux/reduxHook";
import { formatPrice } from "@/lib/format";
import Link from "next/link";

const schema = z.object({
  shippingName: z.string().min(1, "Name is required").max(100),
  shippingAddress: z.string().min(1, "Address is required").max(255),
  shippingCity: z.string().min(1, "City is required").max(100),
  shippingPhone: z.string().max(30).optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  promoCode: z.string().max(40).optional(),
  password: z.string().optional(),
});

export default function CheckoutScreen() {
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const { cart, isLoading } = useGetCart();
  const { handleCheckout, isCheckingOut } = useOrderMutations();
  const { data: settings } = useGetSettingsQuery();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      shippingName: user?.fullName ?? "",
      shippingAddress: "",
      shippingCity: "",
      shippingPhone: "",
      email: user?.email ?? "",
      promoCode: "",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    const order = await handleCheckout({
      shippingName: values.shippingName,
      shippingAddress: values.shippingAddress,
      shippingCity: values.shippingCity,
      shippingPhone: values.shippingPhone || undefined,
      promoCode: values.promoCode || undefined,
      email: user ? undefined : values.email || undefined,
      password: user ? undefined : values.password || undefined,
    });
    if (order) {
      router.push(`/orders/${order.id}`);
    }
  };

  if (isLoading) {
    return (
      <div className="maxContainer py-12">
        <div className="h-64 animate-pulse rounded-[28px] bg-[#f5f5f7] dark:bg-[#1d1d1f]" />
      </div>
    );
  }

  if (!cart?.items?.length) {
    return (
      <div className="maxContainer space-y-4 py-20 text-center">
        <p className="text-[19px] text-[#6e6e73]">Your bag is empty.</p>
        <Link href="/products" className="text-[17px] text-link hover:underline">
          Continue shopping ›
        </Link>
      </div>
    );
  }

  const subtotal = cart.subtotal;
  const deliveryFee = settings?.deliveryFee ?? 0;
  const taxPercent = settings?.taxPercent ?? 0;
  const vatPercent = settings?.vatPercent ?? 0;
  const taxAmount = Number(((subtotal * taxPercent) / 100).toFixed(2));
  const vatAmount = Number(((subtotal * vatPercent) / 100).toFixed(2));
  const estimated = Number(
    (subtotal + deliveryFee + taxAmount + vatAmount).toFixed(2),
  );

  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-14 text-center dark:border-white/5 md:py-16">
        <h1 className="text-[40px] font-semibold tracking-[-0.03em] md:text-[56px]">
          Checkout.
        </h1>
        <p className="mt-2 text-[17px] text-[#6e6e73] dark:text-[#a1a1a6]">
          Review the bag, then pay with Paystack.
        </p>
      </section>

      <div className="maxContainer grid gap-12 py-12 md:py-16 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <h2 className="mb-6 text-[21px] font-semibold tracking-tight">
            {user ? "Shipping" : "Guest checkout"}
          </h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
              <div className="auth-field-group divide-y divide-black/[0.08] dark:divide-white/10">
                {!user && (
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem className="space-y-0">
                        <FormControl>
                          <Input
                            className="auth-field rounded-none shadow-none focus-visible:ring-0"
                            placeholder="Email for Paystack receipt"
                            type="email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="px-4 pb-2" />
                      </FormItem>
                    )}
                  />
                )}
                <FormField
                  control={form.control}
                  name="shippingName"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <Input
                          className="auth-field rounded-none shadow-none focus-visible:ring-0"
                          placeholder="Full name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-4 pb-2" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shippingAddress"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <Input
                          className="auth-field rounded-none shadow-none focus-visible:ring-0"
                          placeholder="Street address"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-4 pb-2" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shippingCity"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <Input
                          className="auth-field rounded-none shadow-none focus-visible:ring-0"
                          placeholder="City"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-4 pb-2" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="shippingPhone"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <Input
                          className="auth-field rounded-none shadow-none focus-visible:ring-0"
                          placeholder="Phone (optional)"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-4 pb-2" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="promoCode"
                  render={({ field }) => (
                    <FormItem className="space-y-0">
                      <FormControl>
                        <Input
                          className="auth-field rounded-none shadow-none focus-visible:ring-0"
                          placeholder="Promo code (optional)"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="px-4 pb-2" />
                    </FormItem>
                  )}
                />
                {!user && (
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="space-y-0">
                        <FormControl>
                          <Input
                            className="auth-field rounded-none shadow-none focus-visible:ring-0"
                            placeholder="Create a password (optional)"
                            type="password"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="px-4 pb-2" />
                      </FormItem>
                    )}
                  />
                )}
              </div>
              <p className="pt-2 text-[13px] text-[#6e6e73]">
                Server totals include delivery and tax. Discount is applied after
                the subtotal and before tax. You will pay with Paystack next.
              </p>
              <div className="pt-4">
                <Button
                  type="submit"
                  size="lg"
                  variant="apple"
                  className="h-11 px-8"
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? "Placing order…" : "Continue to Paystack"}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        <aside className="h-fit rounded-[28px] bg-[#f5f5f7] p-7 dark:bg-[#1d1d1f] md:p-8">
          <h2 className="mb-5 text-[17px] font-semibold">Your bag</h2>
          <ul className="mb-5 space-y-4">
            {cart.items.map((item) => {
              const option = [item.variant.color, item.variant.size]
                .filter(Boolean)
                .join(" / ");
              const image =
                item.variant.imageUrl ||
                item.product.coverImageUrl ||
                item.product.imageUrl;
              return (
                <li key={item.id} className="flex items-center gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-2xl bg-white dark:bg-[#111]">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium">
                      {item.product.name}
                    </p>
                    <p className="text-[12px] text-[#6e6e73]">
                      {option ? `${option} · ` : ""}× {item.quantity}
                    </p>
                  </div>
                  <span className="text-[14px] tabular-nums">
                    {formatPrice(item.lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="space-y-2 border-t border-black/[0.08] pt-4 text-[14px] dark:border-white/10">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="tabular-nums">{formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({taxPercent}%)</span>
              <span className="tabular-nums">{formatPrice(taxAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>VAT ({vatPercent}%)</span>
              <span className="tabular-nums">{formatPrice(vatAmount)}</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-[17px] font-semibold">
            <span>Estimated total</span>
            <span className="tabular-nums">{formatPrice(estimated)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
