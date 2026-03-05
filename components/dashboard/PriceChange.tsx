import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn, formatPercent } from "@/lib/utils";

interface PriceChangeProps {
  value: number | null | undefined;
  showIcon?: boolean;
  className?: string;
}

export function PriceChange({ value, showIcon = true, className }: PriceChangeProps) {
  if (value === null || value === undefined) {
    return <span className={cn("text-tv-muted text-[12px] font-mono", className)}>—</span>;
  }

  const isUp = value > 0;
  const isFlat = value === 0;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[12px] font-mono font-medium tabular-nums",
        isFlat ? "text-tv-muted" : isUp ? "text-tv-green" : "text-tv-red",
        className
      )}
    >
      {showIcon && (
        isFlat ? <Minus className="h-3 w-3" /> :
        isUp ? <TrendingUp className="h-3 w-3" /> :
        <TrendingDown className="h-3 w-3" />
      )}
      {formatPercent(value)}
    </span>
  );
}
