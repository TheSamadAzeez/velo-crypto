'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Star, X } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { PriceChange } from './PriceChange';
import {
  cn,
  formatPrice,
  formatLargeNumber,
  formatPercent,
  formatSupply,
  transformChartData,
} from '@/lib/utils';
import { useCoinChart } from '@/hooks/useCrypto';
import type { Coin, ChartDays } from '@/types';

const CHART_DAYS: { value: ChartDays; label: string }[] = [
  { value: 1, label: '1D' },
  { value: 7, label: '1W' },
  { value: 30, label: '1M' },
  { value: 90, label: '3M' },
  { value: 365, label: '1Y' },
];

interface CoinDetailDialogProps {
  coin: Coin | null;
  open: boolean;
  onClose: () => void;
  isWatched: boolean;
  onToggleWatchlist: (id: string) => void;
}

function TVTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className='bg-tv-panel border border-tv-border rounded-sm px-3 py-2 shadow-xl text-[11px] font-mono'>
      <p className='text-tv-muted mb-0.5'>{label}</p>
      <p className='font-semibold text-tv-text tabular-nums'>
        {formatPrice(payload[0].value)}
      </p>
    </div>
  );
}

export function CoinDetailDialog({
  coin,
  open,
  onClose,
  isWatched,
  onToggleWatchlist,
}: CoinDetailDialogProps) {
  const [days, setDays] = useState<ChartDays>(7);
  const { data: chartData, isLoading: chartLoading } = useCoinChart(
    coin?.id ?? null,
    days
  );

  const chartPoints = chartData
    ? transformChartData(chartData.prices, days)
    : [];
  const isUp =
    chartPoints.length >= 2
      ? chartPoints[chartPoints.length - 1].price >= chartPoints[0].price
      : true;
  const lineColor = isUp ? '#26a69a' : '#ef5350';
  const openPrice = chartPoints[0]?.price;

  if (!coin) return null;

  const stats = [
    {
      label: 'Current Price',
      value: formatPrice(coin.current_price),
      mono: true,
    },
    { label: '24h High', value: formatPrice(coin.high_24h), mono: true },
    { label: '24h Low', value: formatPrice(coin.low_24h), mono: true },
    {
      label: 'Market Cap',
      value: formatLargeNumber(coin.market_cap),
      mono: true,
    },
    {
      label: 'Volume 24h',
      value: formatLargeNumber(coin.total_volume),
      mono: true,
    },
    {
      label: 'Circulating',
      value: formatSupply(coin.circulating_supply, coin.symbol),
      mono: true,
    },
    { label: 'All-Time High', value: formatPrice(coin.ath), mono: true },
    {
      label: 'ATH Change',
      value: formatPercent(coin.ath_change_percentage),
      mono: true,
    },
    {
      label: 'Max Supply',
      value: coin.max_supply
        ? formatSupply(coin.max_supply, coin.symbol)
        : 'Unlimited',
      mono: true,
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className='max-w-2xl max-h-[90vh] sm:max-h-[90vh] overflow-y-auto p-0 bg-tv-panel border-tv-border rounded-sm gap-0'>
        {/* TV-style top bar */}
        <div className='flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3 border-b border-tv-border'>
          <div className='flex items-center gap-3'>
            <div className='relative h-8 w-8 shrink-0'>
              <Image
                src={coin.image}
                alt={coin.name}
                fill
                sizes='32px'
                className='rounded-full'
              />
            </div>
            <div>
              <div className='flex items-center gap-2'>
                <span className='font-semibold text-[13px] text-tv-text'>
                  {coin.name}
                </span>
                <span className='text-[10px] font-mono text-tv-muted bg-tv-bg px-1.5 py-0.5 rounded-sm border border-tv-border uppercase'>
                  {coin.symbol}
                </span>
                <span className='rank-badge'>#{coin.market_cap_rank}</span>
              </div>
              <div className='flex items-center gap-2 mt-0.5'>
                <span className='font-mono font-semibold text-[15px] text-tv-text tabular-nums'>
                  {formatPrice(coin.current_price)}
                </span>
                <PriceChange
                  value={coin.price_change_percentage_24h}
                  showIcon
                />
              </div>
            </div>
          </div>

          <div className='flex items-center gap-2'>
            <button
              onClick={() => onToggleWatchlist(coin.id)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 h-7 rounded-sm text-[11px] font-semibold border transition-colors',
                isWatched
                  ? 'border-tv-yellow/40 text-tv-yellow bg-tv-yellow/10'
                  : 'border-tv-border text-tv-muted hover:text-tv-text hover:border-tv-muted'
              )}
            >
              <Star className={cn('h-3 w-3', isWatched && 'fill-tv-yellow')} />
              {isWatched ? 'Watching' : 'Watch'}
            </button>
            <button
              onClick={onClose}
              className='h-7 w-7 flex items-center justify-center rounded-sm border border-tv-border text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors'
            >
              <X className='h-3.5 w-3.5' />
            </button>
          </div>
        </div>

        <div className='p-3 sm:p-4 space-y-3 sm:space-y-4'>
          {/* Chart timeframe selector */}
          <div className='flex items-center gap-1'>
            {CHART_DAYS.map((d) => (
              <button
                key={d.value}
                onClick={() => setDays(d.value)}
                className={cn(
                  'px-2.5 h-6 rounded-sm text-[11px] font-mono font-semibold transition-colors',
                  days === d.value
                    ? 'bg-tv-blue/20 text-tv-blue border border-tv-blue/30'
                    : 'text-tv-muted hover:text-tv-text hover:bg-tv-hover'
                )}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Chart */}
          <div className='h-56 bg-tv-bg rounded-sm border border-tv-border p-3 -mx-0'>
            {chartLoading ? (
              <Skeleton className='h-full w-full bg-tv-hover rounded-sm' />
            ) : chartPoints.length === 0 ? (
              <div className='h-full flex items-center justify-center text-[12px] text-tv-muted font-mono'>
                Chart data unavailable
              </div>
            ) : (
              <ResponsiveContainer width='100%' height='100%'>
                <AreaChart
                  data={chartPoints}
                  margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id='tvGrad' x1='0' y1='0' x2='0' y2='1'>
                      <stop
                        offset='5%'
                        stopColor={lineColor}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset='95%'
                        stopColor={lineColor}
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey='time'
                    tick={{
                      fontSize: 9,
                      fill: '#787b86',
                      fontFamily: 'var(--font-ibm-mono)',
                    }}
                    tickLine={false}
                    axisLine={false}
                    interval='preserveStartEnd'
                    minTickGap={60}
                  />
                  <YAxis
                    tick={{
                      fontSize: 9,
                      fill: '#787b86',
                      fontFamily: 'var(--font-ibm-mono)',
                    }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => formatPrice(v)}
                    width={56}
                    domain={['auto', 'auto']}
                  />
                  {openPrice && (
                    <ReferenceLine
                      y={openPrice}
                      stroke='#787b86'
                      strokeDasharray='3 3'
                      strokeWidth={0.8}
                    />
                  )}
                  <Tooltip
                    content={<TVTooltip />}
                    cursor={{
                      stroke: '#787b86',
                      strokeWidth: 0.8,
                      strokeDasharray: '3 3',
                    }}
                  />
                  <Area
                    type='monotone'
                    dataKey='price'
                    stroke={lineColor}
                    strokeWidth={1.5}
                    fill='url(#tvGrad)'
                    dot={false}
                    activeDot={{ r: 3, fill: lineColor, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Stats grid — TV info panel style */}
          <div className='grid grid-cols-2 sm:grid-cols-3 gap-px bg-tv-border rounded-sm overflow-hidden border border-tv-border'>
            {stats.map(({ label, value }) => (
              <div key={label} className='bg-tv-bg px-3 py-2.5'>
                <p className='text-[9px] font-semibold uppercase tracking-[0.1em] text-tv-muted mb-1'>
                  {label}
                </p>
                <p className='text-[12px] font-mono font-semibold text-tv-text tabular-nums truncate'>
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
