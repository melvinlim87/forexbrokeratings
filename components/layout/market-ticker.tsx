'use client';

import { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface ForexPair {
  pair: string;
  price: string;
  change: number;
  changePercent: number;
}

const BASE_PAIRS: Array<{ pair: string; basePrice: number }> = [
  { pair: 'EUR/USD', basePrice: 1.0842 },
  { pair: 'GBP/USD', basePrice: 1.2695 },
  { pair: 'USD/JPY', basePrice: 150.32 },
  { pair: 'AUD/USD', basePrice: 0.6528 },
  { pair: 'USD/CHF', basePrice: 0.8841 },
  { pair: 'USD/CAD', basePrice: 1.3562 },
  { pair: 'NZD/USD', basePrice: 0.5987 },
  { pair: 'EUR/GBP', basePrice: 0.8541 },
  { pair: 'XAU/USD', basePrice: 2328.50 },
  { pair: 'BTC/USD', basePrice: 68420.00 },
  { pair: 'EUR/JPY', basePrice: 162.95 },
  { pair: 'GBP/JPY', basePrice: 190.78 },
];

// Deterministic static initial pairs for 100% hydration match
const getInitialPairs = (): ForexPair[] => {
  return BASE_PAIRS.map(({ pair, basePrice }) => {
    const decimals = basePrice > 100 ? (pair === 'XAU/USD' ? 2 : pair === 'BTC/USD' ? 0 : 2) : 5;
    return {
      pair,
      price: basePrice.toFixed(decimals),
      change: 0.0002,
      changePercent: 0.05,
    };
  });
};

const getLivePairs = (): ForexPair[] => {
  return BASE_PAIRS.map(({ pair, basePrice }) => {
    const change = (Math.random() - 0.48) * (basePrice > 100 ? 0.5 : 0.002);
    const changePercent = (change / basePrice) * 100;
    const decimals = basePrice > 100 ? (pair === 'XAU/USD' ? 2 : pair === 'BTC/USD' ? 0 : 2) : 5;
    return {
      pair,
      price: (basePrice + change).toFixed(decimals),
      change,
      changePercent,
    };
  });
};

export default function MarketTicker() {
  const [pairs, setPairs] = useState<ForexPair[]>(getInitialPairs);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const dismissed = localStorage.getItem('market-ticker-dismissed');
    if (dismissed) setIsDismissed(true);
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    localStorage.setItem('market-ticker-dismissed', '1');
  };

  // Update prices every 5 seconds only after client is mounted
  useEffect(() => {
    if (!mounted) return;
    const interval = setInterval(() => {
      setPairs(getLivePairs());
    }, 5000);
    return () => clearInterval(interval);
  }, [mounted]);

  // Auto-scroll
  useEffect(() => {
    if (!scrollRef.current || isPaused) return;
    const el = scrollRef.current;
    let pos = el.scrollLeft;
    const maxScroll = el.scrollWidth - el.clientWidth;

    const scroll = () => {
      if (!isPaused) {
        pos += 0.5;
        if (pos >= maxScroll) pos = 0;
        el.scrollLeft = pos;
      }
    };
    const raf = setInterval(scroll, 30);
    return () => clearInterval(raf);
  }, [isPaused]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollLeft += dir === 'left' ? -200 : 200;
  };

  if (isDismissed) return null;

  return (
    <div
      className="relative bg-slate-950 border-b border-slate-800/80 text-white z-40 overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Live Forex Market Rates"
    >
      <div className="container mx-auto px-4 flex items-center h-9 gap-3">
        {/* Live label badge */}
        <div className="flex-shrink-0 flex items-center gap-1.5 text-[13px] font-semibold text-slate-400 uppercase tracking-wider">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="hidden sm:inline text-slate-300">Live</span>
        </div>

        {/* Scroll controls */}
        <div className="hidden md:flex items-center gap-0.5 flex-shrink-0">
          <button
            onClick={() => scroll('left')}
            className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Scroll rates left"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Scroll rates right"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Ticker items */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-x-hidden flex items-center gap-6 scroll-smooth whitespace-nowrap"
          style={{ maskImage: 'linear-gradient(to right, transparent, black 16px, black calc(100% - 16px), transparent)' }}
        >
          {pairs.map((p) => {
            const isUp = p.change >= 0;
            return (
              <div key={p.pair} className="inline-flex items-center gap-1.5 flex-shrink-0 text-[13px]">
                <span className="font-semibold text-slate-300">{p.pair}</span>
                <span className="font-mono font-medium text-white">{p.price}</span>
                <span
                  className={`flex items-center gap-0.5 font-medium ${
                    isUp ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {isUp ? (
                    <TrendingUp className="h-3 w-3 inline flex-shrink-0" />
                  ) : (
                    <TrendingDown className="h-3 w-3 inline flex-shrink-0" />
                  )}
                  <span>{isUp ? '+' : ''}{p.changePercent.toFixed(2)}%</span>
                </span>
              </div>
            );
          })}
        </div>

        {/* Dismiss button */}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded transition-colors"
          aria-label="Dismiss market ticker"
          title="Dismiss ticker"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
