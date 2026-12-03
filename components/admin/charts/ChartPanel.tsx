import { cn } from "@/lib/utils";

type ChartPanelProps = {
  title: string;
  subtitle?: string;
  meta?: React.ReactNode;
  className?: string;
  /** Nested inside a shared board: drop outer chrome. */
  flush?: boolean;
  /** Tighter header for dense bento cells. */
  compact?: boolean;
  children: React.ReactNode;
};

export default function ChartPanel({
  title,
  subtitle,
  meta,
  className,
  flush = false,
  compact = false,
  children,
}: ChartPanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden",
        flush
          ? "rounded-none border-0 bg-transparent p-4 shadow-none md:p-5"
          : "rounded-[32px] border border-black/[0.04] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#161617] md:p-6",
        className,
      )}
    >
      <div
        className={cn(
          "flex shrink-0 flex-wrap items-start justify-between gap-3",
          compact ? "mb-3" : "mb-5 gap-4",
        )}
      >
        <div className="min-w-0">
          <h3
            className={cn(
              "font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]",
              compact ? "text-[14px]" : "text-[17px]",
            )}
          >
            {title}
          </h3>
          {subtitle && !compact ? (
            <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {meta ? <div className="shrink-0">{meta}</div> : null}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}
