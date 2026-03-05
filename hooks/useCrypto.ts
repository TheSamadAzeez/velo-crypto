import { useQuery } from "@tanstack/react-query";
import { coinService } from "@/services/coinGecko";
import type { ChartDays } from "@/types";

export const queryKeys = {
  markets: ["coins", "markets"] as const,
  chart: (coinId: string, days: ChartDays) => ["coins", "chart", coinId, days] as const,
  global: ["global"] as const,
};

export function useMarkets() {
  return useQuery({
    queryKey: queryKeys.markets,
    queryFn: coinService.getMarkets,
    refetchInterval: 60_000,        // auto-refresh every 60s
    staleTime: 30_000,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
  });
}

export function useCoinChart(coinId: string | null, days: ChartDays) {
  return useQuery({
    queryKey: queryKeys.chart(coinId ?? "", days),
    queryFn: () => coinService.getMarketChart(coinId!, days),
    enabled: !!coinId,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useGlobalData() {
  return useQuery({
    queryKey: queryKeys.global,
    queryFn: coinService.getGlobalData,
    refetchInterval: 120_000,
    staleTime: 60_000,
  });
}
