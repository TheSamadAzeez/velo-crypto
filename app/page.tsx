'use client';

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navbar } from '@/components/layout/Navbar';
import { StatsRow } from '@/components/dashboard/StatsRow';
import { CoinTable } from '@/components/dashboard/CoinTable';
import { CoinDetailDialog } from '@/components/dashboard/CoinDetailDialog';
import { PortfolioTab } from '@/components/dashboard/PortfolioTab';
import { ErrorAlert } from '@/components/dashboard/ErrorAlert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMarkets, queryKeys } from '@/hooks/useCrypto';
import { useWatchlist } from '@/hooks/useWatchlist';
import { usePortfolio } from '@/hooks/usePortfolio';
import { calcPortfolioValue, calcPortfolioChange24h } from '@/lib/utils';
import type { Coin } from '@/types';

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [dismissedError, setDismissedError] = useState(false);
  const [activeTab, setActiveTab] = useState('market');

  const {
    data: coins = [],
    isLoading,
    isFetching,
    error,
    dataUpdatedAt,
  } = useMarkets();
  const { watchlist, toggle: toggleWatchlist, isWatched } = useWatchlist();
  const { portfolio, saveAll, getAmount } = usePortfolio();

  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt) : null;

  const handleRefresh = useCallback(() => {
    setDismissedError(false);
    queryClient.invalidateQueries({ queryKey: queryKeys.markets });
  }, [queryClient]);

  const watchlistCoins = coins.filter((c) => watchlist.includes(c.id));
  const portfolioValue = calcPortfolioValue(coins, portfolio);
  const { absolute: portfolioChange } = calcPortfolioChange24h(
    coins,
    portfolio
  );
  const errorMessage =
    error instanceof Error
      ? error.message
      : error
      ? 'Failed to load market data.'
      : null;

  return (
    <div className='min-h-screen bg-tv-bg'>
      <Navbar
        lastUpdated={lastUpdated}
        isFetching={isFetching}
        onRefresh={handleRefresh}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className='max-w-screen-2xl mx-auto px-4 sm:px-5 py-4 space-y-4'>
        {errorMessage && !dismissedError && (
          <ErrorAlert
            message={errorMessage}
            onDismiss={() => setDismissedError(true)}
          />
        )}

        <StatsRow
          coins={coins}
          watchlistCount={watchlist.length}
          portfolioValue={portfolioValue}
          portfolioChange={portfolioChange}
          loading={isLoading}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {/* Main tabs list hidden if we want header to be the primary navigation. We'll leave it visible for structural purpose, or you can choose to hide it using `hidden`. */}
          <TabsList className='md:hidden mb-4'>
            <TabsTrigger value='market'>Market Overview</TabsTrigger>
            <TabsTrigger value='watchlist'>
              Watchlist
              {watchlist.length > 0 && (
                <span className='ml-1.5 text-[9px] bg-tv-blue/20 text-tv-blue border border-tv-blue/30 rounded-sm px-1.5 py-0.5 font-mono font-bold leading-none'>
                  {watchlist.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value='portfolio'>Portfolio</TabsTrigger>
          </TabsList>

          <TabsContent value='market'>
            <CoinTable
              coins={coins}
              loading={isLoading}
              watchlist={watchlist}
              onToggleWatchlist={toggleWatchlist}
              onSelectCoin={setSelectedCoin}
              showSearch
            />
          </TabsContent>

          <TabsContent value='watchlist'>
            <CoinTable
              coins={watchlistCoins}
              loading={isLoading}
              watchlist={watchlist}
              onToggleWatchlist={toggleWatchlist}
              onSelectCoin={setSelectedCoin}
              showSearch={false}
              emptyMessage='No coins on your watchlist. Click ★ on any row to add it.'
            />
          </TabsContent>

          <TabsContent value='portfolio'>
            <PortfolioTab
              coins={coins}
              portfolio={portfolio}
              onSaveAll={saveAll}
              loading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </main>

      <CoinDetailDialog
        coin={selectedCoin}
        open={!!selectedCoin}
        onClose={() => setSelectedCoin(null)}
        isWatched={selectedCoin ? isWatched(selectedCoin.id) : false}
        onToggleWatchlist={toggleWatchlist}
      />
    </div>
  );
}
