import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ChartDataPoint, Coin } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Number Formatters ──────────────────────────────────────────────────────────

export function formatPrice(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  if (n >= 1000) return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (n >= 1) return "$" + n.toFixed(4);
  return "$" + n.toFixed(6);
}

export function formatLargeNumber(n: number | null | undefined): string {
  if (!n) return "—";
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
  return "$" + n.toLocaleString();
}

export function formatPercent(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  const sign = n >= 0 ? "+" : "";
  return sign + n.toFixed(2) + "%";
}

export function formatSupply(n: number | null | undefined, symbol: string): string {
  if (!n) return "—";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B " + symbol.toUpperCase();
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M " + symbol.toUpperCase();
  return n.toLocaleString() + " " + symbol.toUpperCase();
}

// ─── Chart Data ─────────────────────────────────────────────────────────────────

export function transformChartData(
  prices: [number, number][],
  days: number
): ChartDataPoint[] {
  return prices.map(([ts, price]) => ({
    timestamp: ts,
    time: days <= 1
      ? new Date(ts).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      : new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    price: Number(price.toFixed(days <= 1 ? 2 : 4)),
  }));
}

// ─── Portfolio Calculations ─────────────────────────────────────────────────────

export function calcPortfolioValue(
  coins: Coin[],
  portfolio: Record<string, number>
): number {
  return coins.reduce((sum, c) => sum + (portfolio[c.id] ?? 0) * c.current_price, 0);
}

export function calcPortfolioChange24h(
  coins: Coin[],
  portfolio: Record<string, number>
): { absolute: number; percent: number } {
  let currentValue = 0;
  let previousValue = 0;

  coins.forEach((c) => {
    const amount = portfolio[c.id] ?? 0;
    if (!amount) return;
    const prev = c.current_price / (1 + (c.price_change_percentage_24h ?? 0) / 100);
    currentValue += c.current_price * amount;
    previousValue += prev * amount;
  });

  const absolute = currentValue - previousValue;
  const percent = previousValue > 0 ? (absolute / previousValue) * 100 : 0;
  return { absolute, percent };
}
