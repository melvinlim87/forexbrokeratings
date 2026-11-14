'use client';

/**
 * Shared logo component with proper initials fallback.
 * Uses bestLogoUrl() which returns local /logos/ or Google Favicon 256px.
 * On error → styled initials (never an empty box).
 */

import { useState } from 'react';
import { initialsOf, bestLogoUrl } from '../_data/entities';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { smallLogo, useSmallLogo } from '@/lib/logo-small';

export function BrokerLogo({
  logo,
  name,
  logoColor,
  size = 68,
  className = '',
  logoTile,
  lazy = false,
  wide = false,
}: {
  logo: string | null;
  name: string;
  logoColor: string;
  size?: number;
  className?: string;
  logoTile?: string | null;
  /** Below the fold (e.g. alternatives): load lazily. The hero logo stays eager, since it is part of the first paint. */
  lazy?: boolean;
  /** Wider horizontal badge for review hero headers so wide wordmarks (IC Markets, IBKR, FTMO) render large & crisp. */
  wide?: boolean;
}) {
  const normalized = logo === '/logos/etoro.svg' ? '/logos/etoro.png' : logo;
  const src = bestLogoUrl(normalized);
  const [failed, setFailed] = useState(false);
  const [fullSize, setFullSize] = useState(false); // the small copy did not load: use the original
  const showImage = !!src && !failed;
  const boxWidth = wide ? Math.round(size * 1.5) : size;
  const sm = !fullSize && !wide && useSmallLogo(size) ? smallLogo(src) : null;

  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl transition-transform duration-200 ${className}`}
      style={{
        width: boxWidth,
        height: size,
        background: LOGO_TILE_BG[logoTileOf(normalized, logoTile)],
        border: '1px solid rgba(255, 255, 255, 0.85)',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
        padding: showImage ? (wide ? '6px 10px' : 2) : 0,
        color: logoColor,
      }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <picture className="flex h-full w-full items-center justify-center">
          {sm && <source srcSet={sm.webp} type="image/webp" />}
        <img
          src={sm ? sm.fallback : src!}
          alt={`${name} logo`}
          width={boxWidth - 8}
          height={size - 8}
          decoding="async"
          className="max-h-full max-w-full h-full w-full object-contain select-none transition-transform duration-200 hover:scale-105"
          loading={lazy ? 'lazy' : 'eager'}
          onError={() => (sm ? setFullSize(true) : setFailed(true))}
        />
        </picture>
      ) : (
        <div
          className="h-full w-full flex items-center justify-center font-black tracking-wider text-white"
          style={{
            background: `linear-gradient(135deg, ${logoColor || '#6366F1'} 0%, #0f172a 100%)`,
            fontSize: Math.max(13, Math.round(size * 0.34)),
          }}
        >
          {initialsOf(name)}
        </div>
      )}
    </div>
  );
}
