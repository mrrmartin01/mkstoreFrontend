import Link from "next/link";
import { _siteConfig } from "@/config/site";
import { footerNavGroups } from "@/config/storeNav";

export default function StoreFooter() {
  return (
    <footer className="apple-surface mt-auto border-t border-black/[0.06] dark:border-white/10">
      <div className="maxContainer space-y-10 py-12">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="text-[13px] font-semibold tracking-tight">
              {_siteConfig.name}
            </p>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
              Clothing from Accra. Browse, bag, and pay with Paystack - card or
              mobile money.
            </p>
          </div>
          {footerNavGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#86868b]">
                {group.title}
              </p>
              <ul className="space-y-2.5 text-[13px]">
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-[#1d1d1f] hover:text-link dark:text-[#f5f5f7]"
                    >
                      {link.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-5 text-[12px] text-[#86868b] dark:border-white/10">
          <p>
            Copyright © {new Date().getFullYear()} {_siteConfig.name}. All rights
            reserved.
          </p>
          <p>Accra, Ghana</p>
        </div>
      </div>
    </footer>
  );
}
