'use client';

import { useState, useRef, useEffect } from 'react';
import { RefreshCw, Activity, ChevronDown, Menu, X } from 'lucide-react';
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: 'market', label: 'Markets' },
    { id: 'watchlist', label: 'Watchlist' },
    { id: 'portfolio', label: 'Portfolio' },
  ];

  // Close mobile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    }
    if (mobileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () =>
        document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [mobileMenuOpen]);

  return (
    <header className='sticky top-0 z-40 bg-tv-panel border-b border-tv-border'>
      <div className='flex items-center h-[46px] w-full'>
        {/* Mobile menu button */}
        <div className='md:hidden flex items-center h-full' ref={menuRef}>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className='flex items-center justify-center h-full w-10 text-tv-muted hover:text-tv-text transition-colors'
            aria-label='Toggle navigation'
          >
            {mobileMenuOpen ? (
              <X className='h-4 w-4' />
            ) : (
              <Menu className='h-4 w-4' />
            )}
          </button>
        </div>

        {/* Logo */}
        <div className='flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 h-full border-r border-tv-border'>
          <div className='h-6 w-6 rounded bg-tv-green/20 flex items-center justify-center shrink-0'>
            <Activity className='h-3.5 w-3.5 text-tv-green' />
          </div>
          <span className='font-semibold text-[13px] tracking-tight text-tv-text'>
            VELO
          </span>
          <span className='text-2xs font-mono text-tv-muted bg-tv-hover px-1.5 py-0.5 rounded-sm ml-1 hidden xs:inline'>
            CRYPTO
          </span>
        </div>

        {/* Center nav — desktop only */}
        <nav className='hidden md:flex items-center gap-0.5 px-3 h-full border-r border-tv-border'>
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

        {/* Live indicator — hidden on very small screens */}
        <div className='hidden sm:flex items-center gap-2 px-4 border-r border-tv-border h-full'>
          <span className='h-1.5 w-1.5 rounded-full bg-tv-green animate-blink' />
          <span className='text-[11px] font-mono text-tv-muted'>LIVE</span>
        </div>

        <div className='flex-1' />

        {/* Right */}
        <div className='flex items-center gap-1 px-2 sm:px-3 h-full'>
          {lastUpdated && (
            <span className='text-[11px] font-mono text-tv-muted hidden sm:block mr-2'>
              {lastUpdated.toLocaleTimeString('en-US', { hour12: false })}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={isFetching}
            className={cn(
              'flex items-center gap-1.5 px-2 sm:px-3 h-7 rounded-sm text-[12px] font-medium border border-tv-border',
              'text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors',
              isFetching && 'opacity-50 cursor-not-allowed'
            )}
          >
            <RefreshCw
              className={cn('h-3 w-3', isFetching && 'animate-spin')}
            />
            <span className='hidden sm:inline'>Refresh</span>
          </button>
          <button className='flex items-center gap-1 px-2 sm:px-3 h-7 rounded-sm text-[12px] font-medium border border-tv-border text-tv-muted hover:text-tv-text hover:border-tv-muted transition-colors'>
            USD <ChevronDown className='h-3 w-3' />
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {mobileMenuOpen && (
        <div className='md:hidden border-t border-tv-border bg-tv-panel animate-fade-in'>
          <nav className='flex flex-col py-1'>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  onTabChange?.(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={cn(
                  'px-4 py-2.5 text-left text-[13px] font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-tv-hover text-tv-text'
                    : 'text-tv-muted hover:text-tv-text hover:bg-tv-hover'
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
