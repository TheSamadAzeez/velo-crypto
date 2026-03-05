import axios from "axios";
import type { Coin, CoinMarketChart, GlobalData } from "@/types";

const COIN_IDS = [
  "bitcoin",
  "ethereum",
  "solana",
  "cardano",
  "avalanche-2",
  "chainlink",
  "polkadot",
  "uniswap",
  "litecoin",
  "dogecoin",
  "ripple",
  "binancecoin",
];

const coinGeckoClient = axios.create({
  baseURL: "https://api.coingecko.com/api/v3",
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

// Response interceptor for consistent error handling
coinGeckoClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 429) {
        throw new Error("Rate limit reached. Please wait a moment before refreshing.");
      }
      if (error.response?.status === 404) {
        throw new Error("Resource not found.");
      }
      if (!error.response) {
        throw new Error("Network error. Please check your connection.");
      }
    }
    throw error;
  }
);

export const coinService = {
  async getMarkets(): Promise<Coin[]> {
    const { data } = await coinGeckoClient.get<Coin[]>("/coins/markets", {
      params: {
        vs_currency: "usd",
        ids: COIN_IDS.join(","),
        order: "market_cap_desc",
        per_page: 20,
        page: 1,
        sparkline: true,
        price_change_percentage: "1h,24h,7d",
      },
    });
    return data;
  },

  async getMarketChart(coinId: string, days: number): Promise<CoinMarketChart> {
    const { data } = await coinGeckoClient.get<CoinMarketChart>(
      `/coins/${coinId}/market_chart`,
      {
        params: {
          vs_currency: "usd",
          days,
          interval: days <= 1 ? "hourly" : "daily",
        },
      }
    );
    return data;
  },

  async getGlobalData(): Promise<GlobalData> {
    const { data } = await coinGeckoClient.get<GlobalData>("/global");
    return data;
  },
};

export { COIN_IDS };
