import Link from "next/link";
import StorePage from "@/components/layout/StorePage";

export default function ShippingScreen() {
  return (
    <StorePage
      title="Shipping."
      lede="Delivery is added on the server at checkout. The fee you see is the fee you pay."
    >
      <div className="mx-auto max-w-2xl space-y-8 text-[17px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
        <section>
          <h2 className="text-[19px] font-semibold text-foreground">
            Online orders
          </h2>
          <p className="mt-2">
            We deliver paid orders in Ghana. The delivery fee and any tax are
            taken from store settings and added after your bag subtotal - and
            after a valid promo, if you used one.
          </p>
        </section>
        <section>
          <h2 className="text-[19px] font-semibold text-foreground">
            In-store
          </h2>
          <p className="mt-2">
            Buy at the counter with cash or card. There is no delivery charge on
            a POS sale. Bring the receipt if you need to come back about a size.
          </p>
        </section>
        <section>
          <h2 className="text-[19px] font-semibold text-foreground">
            Stock
          </h2>
          <p className="mt-2">
            Placing an order holds the variants in your bag. If payment is not
            completed, cancel the order so the stock is returned to the
            catalogue.
          </p>
        </section>
        <p>
          Need a status update?{" "}
          <Link href="/orders" className="text-link hover:underline">
            Check your orders
          </Link>{" "}
          or{" "}
          <Link href="/contact" className="text-link hover:underline">
            contact us
          </Link>
          .
        </p>
      </div>
    </StorePage>
  );
}
