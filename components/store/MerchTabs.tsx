"use client";

import { cn } from "@/lib/utils";

export type MerchTab = {
  id: string;
  label: string;
};

export default function MerchTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: MerchTab[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      className="inline-flex rounded-full bg-white p-1 ring-1 ring-black/[0.06] dark:bg-[#1c1c1e] dark:ring-white/10"
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition",
              active
                ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                : "text-[#6e6e73] hover:text-[#1d1d1f] dark:hover:text-white",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
