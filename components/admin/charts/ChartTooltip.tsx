"use client";

type TooltipRow = {
  label: string;
  value: string;
  color?: string;
};

type ChartTooltipProps = {
  active?: boolean;
  label?: string;
  rows?: TooltipRow[];
};

export default function ChartTooltip({
  active,
  label,
  rows = [],
}: ChartTooltipProps) {
  if (!active || rows.length === 0) return null;

  return (
    <div className="min-w-[160px] rounded-2xl bg-[#1d1d1f]/95 px-3.5 py-3 text-white shadow-xl ring-1 ring-white/10 backdrop-blur-md">
      {label ? (
        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-white/55">
          {label}
        </p>
      ) : null}
      <div className="space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-6 text-[12px]"
          >
            <span className="flex items-center gap-2 text-white/70">
              {row.color ? (
                <span
                  className="size-2 rounded-full"
                  style={{ background: row.color }}
                  aria-hidden
                />
              ) : null}
              {row.label}
            </span>
            <span className="font-semibold tabular-nums text-white">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
