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
}: {
  logo: string | null;
  name: string;
  logoColor: string;
  size?: number;
  className?: string;
  logoTile?: string | null;
  /** Below the fold (e.g. alternatives): load lazily. The hero logo stays eager, since it is part of the first paint. */
  lazy?: boolean;
}) {
  const normalized = logo === '/logos/etoro.svg' ? '/logos/etoro.png' : logo;
  const src = bestLogoUrl(normalized);
  const [failed, setFailed] = useState(false);
  const [fullSize, setFullSize] = useState(false); // the small copy did not load: use the original
  const showImage = !!src && !failed;
  const sm = !fullSize && useSmallLogo(size) ? smallLogo(src) : null;

  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl transition-transform duration-200 ${className}`}
      style={{
        width: size,
        height: size,
        background: LOGO_TILE_BG[logoTileOf(normalized, logoTile)],
        border: '1px solid rgba(255, 255, 255, 0.85)',
        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
        padding: showImage ? 2 : 0,
        color: logoColor,
      }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <picture>
          {sm && <source srcSet={sm.webp} type="image/webp" />}
        <img
          src={sm ? sm.fallback : src!}
          alt={`${name} logo`}
          width={size - 4}
          height={size - 4}
          decoding="async"
          className="h-full w-full object-contain select-none transition-transform duration-200 hover:scale-105"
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
