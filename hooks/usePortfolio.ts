"use client";

import { useState, useEffect, useCallback } from "react";
import type { PortfolioState } from "@/types";

const STORAGE_KEY = "velo_portfolio";
const DEFAULT_PORTFOLIO: PortfolioState = { bitcoin: 0.5, ethereum: 3 };

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioState>(DEFAULT_PORTFOLIO);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setPortfolio(JSON.parse(stored));
    } catch {}
    setHydrated(true);
  }, []);

  const updateHolding = useCallback((coinId: string, amount: number) => {
    setPortfolio((prev) => {
      const next = { ...prev, [coinId]: amount };
      if (amount <= 0) delete next[coinId];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const saveAll = useCallback((updates: PortfolioState) => {
    const cleaned = Object.fromEntries(
      Object.entries(updates).filter(([, v]) => v > 0)
    );
    setPortfolio(cleaned);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned)); } catch {}
  }, []);

  const getAmount = useCallback((coinId: string) => portfolio[coinId] ?? 0, [portfolio]);

  return { portfolio, updateHolding, saveAll, getAmount, hydrated };
}
