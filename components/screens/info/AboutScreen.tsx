import Link from "next/link";
import StorePage from "@/components/layout/StorePage";

const values = [
  {
    title: "Considered pieces",
    body: "We stock clothing you can wear to work, weekend, and everything in between - colour, size, and fabric chosen with care.",
  },
  {
    title: "Honest stock",
    body: "What you see is what we have. Variants are held at checkout so a size is not sold twice while you pay.",
  },
  {
    title: "Pay the way you already do",
    body: "Online orders are paid with Paystack - card or mobile money. In-store, cashiers record cash or card at the counter.",
  },
];

export default function AboutScreen() {
  return (
    <StorePage
      title="About."
      lede="A clothing shop built around a simple path: browse the catalogue, pick a colour and size, and take it home."
    >
      <div className="mx-auto max-w-2xl space-y-12 text-[17px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
        <p>
          MK Store is an independent clothing retailer. The shop is here for
          customers who want to see real stock, real prices, and a clear total
          before they pay - no surprise fees invented at the last step.
        </p>
        <ul className="divide-y divide-black/[0.08] dark:divide-white/10">
          {values.map((value) => (
            <li key={value.title} className="py-7 first:pt-0">
              <h2 className="text-[21px] font-semibold tracking-tight text-foreground">
                {value.title}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed">{value.body}</p>
            </li>
          ))}
        </ul>
        <p>
          Questions about a fit, an order, or a store visit?{" "}
          <Link href="/contact" className="text-link hover:underline">
            Contact us
          </Link>{" "}
          or read{" "}
          <Link href="/help" className="text-link hover:underline">
            Help
          </Link>
          .
        </p>
      </div>
    </StorePage>
  );
}
