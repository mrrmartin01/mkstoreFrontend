import Link from "next/link";
import StorePage from "@/components/layout/StorePage";

const faqs = [
  {
    q: "Do I need an account to buy?",
    a: "No. Guest checkout asks for an email and a delivery address so Paystack can send a receipt. You can create a password at checkout if you want to come back later.",
  },
  {
    q: "How do I pay online?",
    a: "After you place an order, pay with Paystack using a card or mobile money. The order stays unpaid until Paystack confirms the payment.",
  },
  {
    q: "Can I cancel?",
    a: "You can cancel a new unpaid order from Your orders. After payment, contact the shop if you need a refund - online refunds go back through Paystack.",
  },
  {
    q: "When will it arrive?",
    a: "We pack paid orders in Accra. See Shipping for delivery and in-store collection.",
  },
  {
    q: "How do reviews work?",
    a: "You can review a product only after you have paid for it (or bought it in-store). The shop can hide a review if it does not belong on the page.",
  },
];

export default function HelpScreen() {
  return (
    <StorePage
      title="Help."
      lede="Short answers for bag, payment, and delivery. Still stuck? Write to the shop."
    >
      <div className="mx-auto max-w-2xl">
        {faqs.map((item) => (
          <div
            key={item.q}
            className="border-b border-black/[0.08] py-8 first:pt-0 last:border-0 dark:border-white/10"
          >
            <h2 className="text-[21px] font-semibold tracking-tight">{item.q}</h2>
            <p className="mt-2 text-[16px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
              {item.a}
            </p>
          </div>
        ))}
        <p className="text-[15px] text-[#6e6e73]">
          <Link href="/shipping" className="text-link hover:underline">
            Shipping details ›
          </Link>
          <span className="mx-3 text-[#d2d2d7]">·</span>
          <Link href="/contact" className="text-link hover:underline">
            Contact us ›
          </Link>
        </p>
      </div>
    </StorePage>
  );
}
