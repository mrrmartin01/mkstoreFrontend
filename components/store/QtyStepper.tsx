"use client";

import { cn } from "@/lib/utils";

type QtyStepperProps = {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  label?: string;
  onChange: (next: number) => void;
  className?: string;
};

export default function QtyStepper({
  value,
  min = 1,
  max,
  disabled,
  label,
  onChange,
  className,
}: QtyStepperProps) {
  const atMin = value <= min;
  const atMax = max != null && value >= max;

  return (
    <div
      className={cn(
        "inline-flex h-11 items-center rounded-full bg-[#f5f5f7] dark:bg-[#1d1d1f]",
        className,
      )}
      role="group"
      aria-label={label ?? "Quantity"}
    >
      <button
        type="button"
        className="flex size-11 items-center justify-center text-[22px] text-[#1d1d1f] disabled:opacity-30 dark:text-white"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || atMin}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-7 text-center text-[15px] tabular-nums">{value}</span>
      <button
        type="button"
        className="flex size-11 items-center justify-center text-[22px] text-[#1d1d1f] disabled:opacity-30 dark:text-white"
        onClick={() =>
          onChange(max != null ? Math.min(max, value + 1) : value + 1)
        }
        disabled={disabled || atMax}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
