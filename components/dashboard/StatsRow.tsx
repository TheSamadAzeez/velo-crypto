import { TrendingUp, TrendingDown, Globe, BarChart3, Star, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatLargeNumber, formatPercent, formatPrice } from "@/lib/utils";
import type { Coin } from "@/types";

interface StatTileProps {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  trend?: number | null;
  loading?: boolean;
  accent?: "green" | "red" | "neutral";
}

function StatTile({ label, value, sub, icon, trend, loading, accent = "neutral" }: StatTileProps) {
  const accentColor = accent === "green" ? "text-tv-green" : accent === "red" ? "text-tv-red" : "text-tv-muted";

  return (
    <div className="bg-tv-panel border border-tv-border rounded-sm p-4 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5 text-tv-muted">
          <span className="[&>svg]:h-3 [&>svg]:w-3">{icon}</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em]">{label}</span>
        </div>
        {trend !== undefined && trend !== null && (
          <span className={cn("flex items-center gap-0.5 text-[11px] font-semibold font-mono", trend >= 0 ? "text-tv-green" : "text-tv-red")}>
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(trend).toFixed(2)}%
          </span>
        )}
      </div>

      {loading ? (
        <>
          <Skeleton className="h-6 w-28 mb-1 bg-tv-hover" />
          <Skeleton className="h-3 w-20 bg-tv-hover" />
        </>
      ) : (
        <>
          <p className={cn("text-xl font-semibold font-mono tracking-tight tabular-nums", accentColor !== "text-tv-muted" ? accentColor : "text-tv-text")}>
            {value}
          </p>
          {sub && <p className="text-[11px] text-tv-muted mt-1 font-mono">{sub}</p>}
        </>
      )}
    </div>
  );
}

interface StatsRowProps {
  coins: Coin[];
  watchlistCount: number;
  portfolioValue: number;
  portfolioChange: number;
  loading: boolean;
}

export function StatsRow({ coins, watchlistCount, portfolioValue, portfolioChange, loading }: StatsRowProps) {
  const totalMCap = coins.reduce((s, c) => s + c.market_cap, 0);
  const totalVol = coins.reduce((s, c) => s + c.total_volume, 0);
  const avgChange = coins.length
    ? coins.reduce((s, c) => s + (c.price_change_percentage_24h ?? 0), 0) / coins.length
    : null;

  const btc = coins.find(c => c.id === "bitcoin");
  const eth = coins.find(c => c.id === "ethereum");

  return (
    <div className="space-y-3">
      {/* Quick ticker strip — TV style */}
      {!loading && (btc || eth) && (
        <div className="flex items-center gap-4 px-1 overflow-x-auto pb-1">
          {[btc, eth].filter(Boolean).map((c) => c && (
            <div key={c.id} className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-tv-muted uppercase">{c.symbol}</span>
              <span className="text-[12px] font-mono font-semibold text-tv-text tabular-nums">{formatPrice(c.current_price)}</span>
              <span className={cn("text-[11px] font-mono", c.price_change_percentage_24h >= 0 ? "text-tv-green" : "text-tv-red")}>
                {c.price_change_percentage_24h >= 0 ? "+" : ""}{c.price_change_percentage_24h.toFixed(2)}%
              </span>
              <span className="text-tv-border">|</span>
            </div>
          ))}
          <span className="text-[11px] text-tv-muted shrink-0">Top coins · auto-refreshes every 60s</span>
        </div>
      )}

      {/* Stat tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <StatTile
          label="Total Market Cap"
          value={formatLargeNumber(totalMCap)}
          sub={`${coins.length} assets tracked`}
          icon={<Globe />}
          trend={avgChange}
          loading={loading}
          accent={avgChange !== null ? (avgChange >= 0 ? "green" : "red") : "neutral"}
        />
        <StatTile
          label="24h Volume"
          value={formatLargeNumber(totalVol)}
          sub="across all tracked"
          icon={<BarChart3 />}
          loading={loading}
        />
        <StatTile
          label="Watchlist"
          value={String(watchlistCount)}
          sub="coins starred"
          icon={<Star />}
          loading={false}
        />
        <StatTile
          label="Portfolio Value"
          value={portfolioValue > 0
            ? `$${portfolioValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : "—"}
          sub={portfolioChange !== 0
            ? `${portfolioChange >= 0 ? "+" : ""}$${portfolioChange.toFixed(2)} today`
            : "No holdings set"}
          icon={<Briefcase />}
          trend={portfolioValue > 0 ? (portfolioChange / (portfolioValue - portfolioChange)) * 100 : null}
          accent={portfolioChange > 0 ? "green" : portfolioChange < 0 ? "red" : "neutral"}
          loading={loading}
        />
      </div>
    </div>
  );
}
