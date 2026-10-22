'use client';

/**
 * Shared logo component with proper initials fallback.
 * Uses bestLogoUrl() which returns local /logos/ or Google Favicon 256px.
 * On error → styled initials (never an empty box).
 */

import { useState } from 'react';
import { initialsOf, bestLogoUrl } from '../_data/entities';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';

export function BrokerLogo({
  logo,
  name,
  logoColor,
  size = 68,
  className = '',
  logoTile,
}: {
  logo: string | null;
  name: string;
  logoColor: string;
  size?: number;
  className?: string;
  logoTile?: string | null;
}) {
  const normalized = logo === '/logos/etoro.svg' ? '/logos/etoro.png' : logo;
  const src = bestLogoUrl(normalized);
  const [failed, setFailed] = useState(false);
  const showImage = !!src && !failed;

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
        <img
          src={src!}
          alt={`${name} logo`}
          className="h-full w-full object-contain select-none transition-transform duration-200 hover:scale-105"
          loading="eager"
          onError={() => setFailed(true)}
        />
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
