"use client";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  size = "md",
  showLabel = true,
  className,
}: ProgressBarProps) {
  const pct = Math.min(Math.max(value, 0), 100);

  const heights = { sm: "h-1.5", md: "h-2.5", lg: "h-4" };

  const color =
    pct >= 100
      ? "bg-green-500"
      : pct >= 75
        ? "bg-emerald-500"
        : pct >= 50
          ? "bg-blue-500"
          : pct >= 25
            ? "bg-yellow-500"
            : "bg-gray-400";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "flex-1 bg-gray-200 rounded-full overflow-hidden",
          heights[size]
        )}
      >
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-medium text-gray-600 min-w-[3rem] text-right">
          {pct.toFixed(1)}%
        </span>
      )}
    </div>
  );
}
