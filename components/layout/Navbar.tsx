'use client';

import { RefreshCw, Activity, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarProps {
  lastUpdated: Date | null;
  isFetching: boolean;
  onRefresh: () => void;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export function Navbar({
  lastUpdated,
  isFetching,
  onRefresh,
  activeTab = 'market',
  onTabChange,
}: NavbarProps) {
  const tabs = [
    { id: 'market', label: 'Markets' },
    { id: 'watchlist', label: 'Watchlist' },
    { id: 'portfolio', label: 'Portfolio' },
  ];

  return (
    <header className='sticky top-0 z-40 h-[46px] bg-tv-panel border-b border-tv-border flex items-center'>
      <div className='flex items-center h-full w-full'>
        {/* Logo */}
        <div className='flex items-center gap-2 px-4 h-full border-r border-tv-border min-w-[160px]'>
          <div className='h-6 w-6 rounded bg-tv-green/20 flex items-center justify-center'>
            <Activity className='h-3.5 w-3.5 text-tv-green' />
          </div>
          <span className='font-semibold text-[13px] tracking-tight text-tv-text'>
            VELO
          </span>
          <span className='text-2xs font-mono text-tv-muted bg-tv-hover px-1.5 py-0.5 rounded-sm ml-1'>
            CRYPTO
          </span>
        </div>

        {/* Center nav */}
        <nav className='flex items-center gap-0.5 px-3 h-full border-r border-tv-border'>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange?.(tab.id)}
              className={cn(
                'px-3 h-7 rounded-sm text-[12px] font-medium transition-colors',
                activeTab === tab.id
                  ? 'bg-tv-hover text-tv-text'
                  : 'text-tv-muted hover:text-tv-text hover:bg-tv-hover'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Live indicator */}
        <div className='flex items-center gap-2 px-4 border-r border-tv-border h-full'>
          <span className='h-1.5 w-1.5 rounded-full bg-tv-green animate-blink' />
          <span className='text-[11px] font-mono text-tv-muted'>LIVE</span>
        </div>

        <div className='flex-1' />

        {/* Right */}
        <div className='flex items-center gap-1 px-3 h-full'>
          {lastUpdated && (
            <span className='text-[11px] font-mono text-tv-muted hidden sm:block mr-2'>
              {lastUpdated.toLocaleTimeString('en-US', { hour12: false })}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={isFetching}
            className={cn(
              'flex items-center gap-1.5 px-3 h-7 rounded-sm text-[12px] font-medium border border-tv-border',
              'text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors',
              isFetching && 'opacity-50 cursor-not-allowed'
            )}
          >
            <RefreshCw
              className={cn('h-3 w-3', isFetching && 'animate-spin')}
            />
            <span className='hidden sm:inline'>Refresh</span>
          </button>
          <button className='flex items-center gap-1 px-3 h-7 rounded-sm text-[12px] font-medium border border-tv-border text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors'>
            USD <ChevronDown className='h-3 w-3' />
          </button>
        </div>
      </div>
    </header>
  );
}
