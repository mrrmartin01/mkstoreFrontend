import { cn } from "@/lib/utils";

type ChartMetaProps = {
  label: string;
  value: string;
  hint?: string | null;
  tone?: "default" | "up" | "down" | "flat";
};

export default function ChartMeta({
  label,
  value,
  hint,
  tone = "default",
}: ChartMetaProps) {
  return (
    <div className="text-right">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#86868b]">
        {label}
      </p>
      <p className="mt-1 text-[22px] font-semibold tabular-nums tracking-tight text-[#1d1d1f] dark:text-white">
        {value}
      </p>
      {hint ? (
        <p
          className={cn(
            "mt-0.5 text-[12px]",
            tone === "up" && "text-[#30d158]",
            tone === "down" && "text-[#ff453a]",
            tone === "flat" && "text-[#86868b]",
            tone === "default" && "text-[#6e6e73] dark:text-[#a1a1a6]",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
