import Link from "next/link";

type StorePageProps = {
  title: string;
  lede: string;
  children: React.ReactNode;
};

export default function StorePage({ title, lede, children }: StorePageProps) {
  return (
    <div>
      <section className="apple-surface border-b border-black/[0.04] py-16 text-center dark:border-white/5 md:py-20">
        <p className="mb-3 text-[12px]">
          <Link href="/" className="text-link hover:underline">
            ‹ Home
          </Link>
        </p>
        <h1 className="text-[40px] font-semibold tracking-[-0.03em] md:text-[56px]">
          {title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[17px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6] md:text-[19px]">
          {lede}
        </p>
      </section>
      <div className="maxContainer py-12 md:py-16">{children}</div>
    </div>
  );
}
