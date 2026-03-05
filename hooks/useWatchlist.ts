"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "velo_watchlist";
const DEFAULT_WATCHLIST = ["bitcoin", "ethereum", "solana"];

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setWatchlist(JSON.parse(stored));
    } catch {}
    setHydrated(true);
  }, []);

  const save = useCallback((next: string[]) => {
    setWatchlist(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }, []);

  const toggle = useCallback((id: string) => {
    setWatchlist((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const isWatched = useCallback((id: string) => watchlist.includes(id), [watchlist]);

  return { watchlist, toggle, isWatched, save, hydrated };
}
