// ─── Coin Types ────────────────────────────────────────────────────────────────

export interface SparklineData {
  price: number[];
}

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_1h_in_currency: number;
  price_change_percentage_24h_in_currency: number;
  price_change_percentage_7d_in_currency: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
  sparkline_in_7d: SparklineData;
}

export interface CoinMarketChart {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface GlobalData {
  data: {
    active_cryptocurrencies: number;
    markets: number;
    total_market_cap: Record<string, number>;
    total_volume: Record<string, number>;
    market_cap_percentage: Record<string, number>;
    market_cap_change_percentage_24h_usd: number;
  };
}

// ─── App State Types ────────────────────────────────────────────────────────────

export type SortField = "market_cap_rank" | "current_price" | "price_change_percentage_24h_in_currency" | "market_cap" | "total_volume";
export type SortDirection = "asc" | "desc";
export type ChartDays = 1 | 7 | 30 | 90 | 365;
export type ActiveTab = "market" | "watchlist" | "portfolio";

export interface PortfolioEntry {
  coinId: string;
  amount: number;
}

export interface PortfolioState {
  [coinId: string]: number;
}

export interface ChartDataPoint {
  time: string;
  price: number;
  timestamp: number;
}
