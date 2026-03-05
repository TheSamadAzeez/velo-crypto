'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Edit3, Check, X, PieChart } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { PriceChange } from './PriceChange';
import {
  formatPrice,
  calcPortfolioValue,
  calcPortfolioChange24h,
} from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { Coin, PortfolioState } from '@/types';

interface PortfolioTabProps {
  coins: Coin[];
  portfolio: PortfolioState;
  onSaveAll: (updates: PortfolioState) => void;
  loading: boolean;
}

export function PortfolioTab({
  coins,
  portfolio,
  onSaveAll,
  loading,
}: PortfolioTabProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});

  const totalValue = calcPortfolioValue(coins, portfolio);
  const { absolute: change24h, percent: changePct } = calcPortfolioChange24h(
    coins,
    portfolio
  );
  const heldCoins = coins.filter((c) => (portfolio[c.id] ?? 0) > 0);

  const startEdit = () => {
    const d: Record<string, string> = {};
    coins.forEach((c) => {
      d[c.id] = portfolio[c.id] ? String(portfolio[c.id]) : '';
    });
    setDraft(d);
    setEditing(true);
  };

  const saveEdit = () => {
    const updates: PortfolioState = {};
    Object.entries(draft).forEach(([id, val]) => {
      const n = parseFloat(val);
      if (!isNaN(n) && n > 0) updates[id] = n;
    });
    onSaveAll(updates);
    setEditing(false);
  };

  return (
    <div className='space-y-3'>
      {/* Summary strip */}
      <div className='grid grid-cols-3 gap-2'>
        {[
          {
            label: 'Total Value',
            value:
              totalValue > 0
                ? `$${totalValue.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`
                : '—',
            sub: null,
            color: 'text-tv-text',
          },
          {
            label: '24h P&L',
            value:
              change24h >= 0
                ? `+${formatPrice(change24h)}`
                : formatPrice(change24h),
            sub:
              changePct !== 0
                ? `${changePct >= 0 ? '+' : ''}${changePct.toFixed(2)}%`
                : null,
            color: change24h >= 0 ? 'text-tv-green' : 'text-tv-red',
          },
          {
            label: 'Positions',
            value: String(heldCoins.length),
            sub: 'active holdings',
            color: 'text-tv-text',
          },
        ].map(({ label, value, sub, color }) => (
          <div
            key={label}
            className='bg-tv-panel border border-tv-border rounded-sm p-4'
          >
            <p className='text-[10px] font-semibold uppercase tracking-[0.1em] text-tv-muted mb-2'>
              {label}
            </p>
            {loading ? (
              <Skeleton className='h-6 w-24 bg-tv-hover' />
            ) : (
              <>
                <p
                  className={cn(
                    'text-xl font-mono font-semibold tabular-nums',
                    color
                  )}
                >
                  {value}
                </p>
                {sub && (
                  <p className='text-[11px] font-mono text-tv-muted mt-1'>
                    {sub}
                  </p>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {/* Holdings panel */}
      <div className='bg-tv-panel border border-tv-border rounded-sm overflow-hidden'>
        {/* Panel header */}
        <div className='flex items-center justify-between px-4 py-2.5 border-b border-tv-border'>
          <span className='text-[11px] font-semibold uppercase tracking-[0.08em] text-tv-muted'>
            Holdings
          </span>
          <div className='flex gap-1.5'>
            {editing ? (
              <>
                <button
                  onClick={() => setEditing(false)}
                  className='flex items-center gap-1 px-2.5 h-6 rounded-sm border border-tv-border text-[11px] text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors'
                >
                  <X className='h-3 w-3' /> Cancel
                </button>
                <button
                  onClick={saveEdit}
                  className='flex items-center gap-1 px-2.5 h-6 rounded-sm border border-tv-green/30 text-[11px] text-tv-green bg-tv-green/10 hover:bg-tv-green/20 transition-colors'
                >
                  <Check className='h-3 w-3' /> Save
                </button>
              </>
            ) : (
              <button
                onClick={startEdit}
                className='flex items-center gap-1 px-2.5 h-6 rounded-sm border border-tv-border text-[11px] text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors'
              >
                <Edit3 className='h-3 w-3' /> Edit
              </button>
            )}
          </div>
        </div>

        {/* Column headers */}
        <div className='hidden sm:grid grid-cols-[1fr_auto_auto_auto] gap-4 px-4 py-2 border-b border-tv-border'>
          {['Asset', 'Holdings', 'Value', '24h'].map((h, i) => (
            <span
              key={h}
              className={cn(
                'text-[10px] font-semibold uppercase tracking-[0.08em] text-tv-muted',
                i > 0 && 'text-right'
              )}
            >
              {h}
            </span>
          ))}
        </div>

        {/* Rows */}
        <div className='flex flex-col divide-y divide-tv-border/50 sm:divide-y-0 sm:block'>
          {loading
            ? Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className='flex flex-col gap-3 px-4 py-3 sm:grid sm:grid-cols-[1fr_auto_auto_auto] sm:gap-4 sm:items-center tv-row'
                >
                  <div className='flex items-center gap-2.5'>
                    <Skeleton className='h-7 w-7 rounded-full bg-tv-hover' />
                    <div className='space-y-1'>
                      <Skeleton className='h-3 w-16 bg-tv-hover' />
                      <Skeleton className='h-2.5 w-10 bg-tv-hover' />
                    </div>
                  </div>
                  <div className='flex justify-between sm:contents'>
                    <span className='sm:hidden text-[10px] uppercase text-tv-muted'>
                      Holdings
                    </span>
                    <Skeleton className='h-3 w-20 sm:ml-auto bg-tv-hover' />
                  </div>
                  <div className='flex justify-between sm:contents'>
                    <span className='sm:hidden text-[10px] uppercase text-tv-muted'>
                      Value
                    </span>
                    <Skeleton className='h-3 w-16 sm:ml-auto bg-tv-hover' />
                  </div>
                  <div className='flex justify-between sm:contents'>
                    <span className='sm:hidden text-[10px] uppercase text-tv-muted'>
                      24h
                    </span>
                    <Skeleton className='h-3 w-12 sm:ml-auto bg-tv-hover' />
                  </div>
                </div>
              ))
            : (editing ? coins : heldCoins).map((coin) => {
                const amount = portfolio[coin.id] ?? 0;
                const value = amount * coin.current_price;
                const pct = totalValue > 0 ? (value / totalValue) * 100 : 0;

                if (!editing && amount === 0) return null;

                return (
                  <div
                    key={coin.id}
                    className='flex flex-col gap-3 px-4 py-3 sm:grid sm:grid-cols-[1fr_auto_auto_auto] sm:gap-4 sm:items-center tv-row'
                  >
                    {/* Asset */}
                    <div className='flex items-center justify-between sm:justify-start'>
                      <div className='flex items-center gap-2.5'>
                        <div className='relative h-7 w-7 shrink-0'>
                          <Image
                            src={coin.image}
                            alt={coin.name}
                            fill
                            sizes='28px'
                            className='rounded-full'
                          />
                        </div>
                        <div>
                          <p className='font-semibold text-[12px] text-tv-text leading-none'>
                            {coin.name}
                          </p>
                          <p className='text-[10px] text-tv-muted uppercase font-mono mt-0.5'>
                            {coin.symbol}
                          </p>
                        </div>
                      </div>
                      {/* Mobile 24h inline with asset name */}
                      <div className='sm:hidden'>
                        <PriceChange
                          value={coin.price_change_percentage_24h}
                          showIcon={false}
                        />
                      </div>
                    </div>

                    {/* Holdings / Edit */}
                    <div className='flex items-center justify-between sm:justify-end'>
                      <span className='sm:hidden text-[10px] font-semibold uppercase tracking-[0.08em] text-tv-muted'>
                        Holdings
                      </span>
                      {editing ? (
                        <input
                          type='number'
                          min='0'
                          step='any'
                          placeholder='0'
                          value={draft[coin.id] ?? ''}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              [coin.id]: e.target.value,
                            }))
                          }
                          className='w-24 h-6 bg-tv-bg border border-tv-border rounded-sm px-2 text-right text-[11px] font-mono text-tv-text focus:outline-none focus:border-tv-blue/60'
                          onClick={(e) => e.stopPropagation()}
                        />
                      ) : (
                        <span className='text-[12px] font-mono text-tv-muted text-right tabular-nums'>
                          {amount > 0
                            ? `${amount} ${coin.symbol.toUpperCase()}`
                            : '—'}
                        </span>
                      )}
                    </div>

                    {/* Value */}
                    <div className='flex items-center justify-between sm:justify-end text-right'>
                      <span className='sm:hidden text-[10px] font-semibold uppercase tracking-[0.08em] text-tv-muted'>
                        Value
                      </span>
                      <div>
                        {amount > 0 ? (
                          <>
                            <p className='text-[12px] font-mono font-semibold text-tv-text tabular-nums'>
                              {formatPrice(value)}
                            </p>
                            <p className='text-[10px] font-mono text-tv-muted'>
                              {pct.toFixed(1)}%
                            </p>
                          </>
                        ) : (
                          <span className='text-[12px] text-tv-muted font-mono'>
                            —
                          </span>
                        )}
                      </div>
                    </div>

                    {/* 24h Desktop */}
                    <div className='hidden sm:block text-right'>
                      <PriceChange
                        value={coin.price_change_percentage_24h}
                        showIcon={false}
                      />
                    </div>
                  </div>
                );
              })}

          {!editing && heldCoins.length === 0 && (
            <div className='py-14 text-center'>
              <PieChart className='h-8 w-8 text-tv-muted/30 mx-auto mb-3' />
              <p className='text-[12px] text-tv-muted font-mono'>
                No holdings yet.
              </p>
              <p className='text-[11px] text-tv-muted/60 mt-1'>
                Click Edit to add positions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
