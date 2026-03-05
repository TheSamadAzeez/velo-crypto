"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, ArrowUp, ArrowDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PriceChange } from "./PriceChange";
import { Sparkline } from "./Sparkline";
import { cn, formatPrice, formatLargeNumber } from "@/lib/utils";
import type { Coin, SortField, SortDirection } from "@/types";

interface CoinTableProps {
  coins: Coin[];
  loading: boolean;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  onSelectCoin: (coin: Coin) => void;
  showSearch?: boolean;
  emptyMessage?: string;
}

type ColDef = {
  key: SortField;
  label: string;
  align?: "left" | "right";
};

const COLS: ColDef[] = [
  { key: "market_cap_rank", label: "#", align: "left" },
  { key: "current_price", label: "Name", align: "left" },
  { key: "current_price", label: "Last", align: "right" },
  { key: "price_change_percentage_24h_in_currency", label: "1h %", align: "right" },
  { key: "price_change_percentage_24h_in_currency", label: "24h %", align: "right" },
  { key: "price_change_percentage_24h_in_currency", label: "7d %", align: "right" },
  { key: "market_cap", label: "Mkt Cap", align: "right" },
  { key: "total_volume", label: "Vol 24h", align: "right" },
];

function SortIcon({ active, dir }: { active: boolean; dir: SortDirection }) {
  if (!active) return <span className="h-3 w-3 inline-block opacity-0 group-hover:opacity-40">↕</span>;
  return dir === "asc"
    ? <ArrowUp className="h-3 w-3 text-tv-text" />
    : <ArrowDown className="h-3 w-3 text-tv-text" />;
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 10 }).map((_, i) => (
        <tr key={i} className="tv-row">
          <td className="px-3 py-2.5"><Skeleton className="h-3.5 w-5 bg-tv-hover" /></td>
          <td className="px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <Skeleton className="h-7 w-7 rounded-full bg-tv-hover shrink-0" />
              <div className="space-y-1">
                <Skeleton className="h-3 w-20 bg-tv-hover" />
                <Skeleton className="h-2.5 w-10 bg-tv-hover" />
              </div>
            </div>
          </td>
          {Array.from({ length: 6 }).map((_, j) => (
            <td key={j} className="px-3 py-2.5 text-right">
              <Skeleton className="h-3.5 w-16 ml-auto bg-tv-hover" />
            </td>
          ))}
          <td className="px-3 py-2.5 text-right"><Skeleton className="h-8 w-20 ml-auto bg-tv-hover" /></td>
          <td className="px-3 py-2.5 w-8" />
        </tr>
      ))}
    </>
  );
}

export function CoinTable({
  coins,
  loading,
  watchlist,
  onToggleWatchlist,
  onSelectCoin,
  showSearch = true,
  emptyMessage = "No coins found.",
}: CoinTableProps) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortField>("market_cap_rank");
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir(field === "market_cap_rank" ? "asc" : "desc"); }
  };

  const filtered = coins
    .filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const av = (a[sortField] as number) ?? 0;
      const bv = (b[sortField] as number) ?? 0;
      return sortDir === "asc" ? av - bv : bv - av;
    });

  return (
    <div className="bg-tv-panel rounded-sm border border-tv-border overflow-hidden">
      {showSearch && (
        <div className="flex items-center gap-3 px-4 py-2.5 border-b border-tv-border">
          <Input
            placeholder="Search symbol or name…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="max-w-[220px] h-7 text-[12px] bg-tv-bg border-tv-border text-tv-text placeholder:text-tv-muted focus-visible:ring-tv-green/40 font-mono"
          />
          <span className="text-[11px] text-tv-muted font-mono ml-auto">
            {loading ? "—" : `${filtered.length} assets`}
          </span>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-tv-border">
              {COLS.map(({ key, label, align }) => (
                <th
                  key={label}
                  onClick={() => handleSort(key)}
                  className={cn(
                    "group px-3 py-2 font-semibold text-[10px] uppercase tracking-[0.08em] text-tv-muted",
                    "cursor-pointer hover:text-tv-text transition-colors select-none whitespace-nowrap",
                    align === "right" ? "text-right" : "text-left"
                  )}
                >
                  <span className="inline-flex items-center gap-1">
                    {align === "right" && <SortIcon active={sortField === key} dir={sortDir} />}
                    {label}
                    {align === "left" && label !== "#" && <SortIcon active={sortField === key} dir={sortDir} />}
                  </span>
                </th>
              ))}
              <th className="px-3 py-2 text-[10px] uppercase tracking-[0.08em] text-tv-muted text-right whitespace-nowrap">7d Chart</th>
              <th className="px-3 py-2 w-8" />
            </tr>
          </thead>
          <tbody>
            {loading ? <SkeletonRows /> : filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-14 text-center text-tv-muted text-[12px] font-mono">
                  {emptyMessage}
                </td>
              </tr>
            ) : filtered.map((coin, idx) => (
              <tr
                key={coin.id}
                className="tv-row cursor-pointer animate-fade-in"
                style={{ animationDelay: `${idx * 20}ms` }}
                onClick={() => onSelectCoin(coin)}
              >
                {/* Rank */}
                <td className="px-3 py-2.5 w-10">
                  <span className="rank-badge">{coin.market_cap_rank}</span>
                </td>

                {/* Name */}
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-7 w-7 shrink-0">
                      <Image src={coin.image} alt={coin.name} fill sizes="28px" className="rounded-full" />
                    </div>
                    <div>
                      <p className="font-semibold text-tv-text leading-none">{coin.name}</p>
                      <p className="text-[10px] text-tv-muted uppercase font-mono mt-0.5">{coin.symbol}</p>
                    </div>
                  </div>
                </td>

                {/* Price */}
                <td className="px-3 py-2.5 text-right">
                  <span className="font-mono font-semibold text-tv-text tabular-nums">{formatPrice(coin.current_price)}</span>
                </td>

                {/* 1h */}
                <td className="px-3 py-2.5 text-right">
                  <PriceChange value={coin.price_change_percentage_1h_in_currency} showIcon={false} />
                </td>

                {/* 24h */}
                <td className="px-3 py-2.5 text-right">
                  <PriceChange value={coin.price_change_percentage_24h_in_currency} showIcon={false} />
                </td>

                {/* 7d */}
                <td className="px-3 py-2.5 text-right">
                  <PriceChange value={coin.price_change_percentage_7d_in_currency} showIcon={false} />
                </td>

                {/* Market Cap */}
                <td className="px-3 py-2.5 text-right font-mono text-tv-muted tabular-nums">
                  {formatLargeNumber(coin.market_cap)}
                </td>

                {/* Volume */}
                <td className="px-3 py-2.5 text-right font-mono text-tv-muted tabular-nums">
                  {formatLargeNumber(coin.total_volume)}
                </td>

                {/* Sparkline */}
                <td className="px-3 py-2.5 text-right">
                  <div className="flex justify-end">
                    <Sparkline
                      data={coin.sparkline_in_7d?.price ?? []}
                      positive={(coin.price_change_percentage_7d_in_currency ?? 0) >= 0}
                    />
                  </div>
                </td>

                {/* Watchlist star */}
                <td
                  className="px-3 py-2.5 text-right"
                  onClick={e => { e.stopPropagation(); onToggleWatchlist(coin.id); }}
                >
                  <button className="opacity-40 hover:opacity-100 transition-opacity p-0.5">
                    <Star
                      className={cn(
                        "h-3.5 w-3.5 transition-colors",
                        watchlist.includes(coin.id)
                          ? "fill-tv-yellow text-tv-yellow opacity-100"
                          : "text-tv-muted"
                      )}
                    />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
