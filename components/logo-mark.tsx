'use client';

import { useState } from 'react';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { smallLogo, useSmallLogo } from '@/lib/logo-small';

function initialsOf(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '??';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
}

/** Logo on a light or dark tile (per the logo audit); initials tile when there is no image or it fails to load. */
export function LogoMark({
  logo, name, logoColor, size = 40, radius = 12, logoTile, className = '', shadow = '0 2px 8px rgba(0, 0, 0, 0.25)',
}: {
  logo?: string | null; name: string; logoColor?: string; size?: number; radius?: number;
  logoTile?: string | null; className?: string; shadow?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [fullSize, setFullSize] = useState(false); // the small copy did not load: use the original
  const src = logo === '/logos/etoro.svg' ? '/logos/etoro.png' : logo;
  const showImage = !!src && !failed;
  const sm = !fullSize && useSmallLogo(size) ? smallLogo(src) : null;
  // Vector wordmarks are wide (about 3:1): a wider tile keeps the mark readable at icon size.
  const wide = showImage && /\.svg$/.test(src!);
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center overflow-hidden ${className}`}
      style={{
        width: wide ? Math.round(size * 1.75) : size,
        height: size,
        borderRadius: radius,
        background: LOGO_TILE_BG[logoTileOf(src, logoTile)],
        border: '1px solid rgba(255, 255, 255, 0.85)',
        boxShadow: shadow,
        padding: showImage ? 2 : 0,
      }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <picture>
          {sm && <source srcSet={sm.webp} type="image/webp" />}
        <img
          src={sm ? sm.fallback : src!}
          alt={`${name} logo`}
          width={(wide ? Math.round(size * 1.75) : size) - 4}
          height={size - 4}
          decoding="async"
          className="h-full w-full select-none object-contain"
          loading="lazy"
          onError={() => (sm ? setFullSize(true) : setFailed(true))}
        />
        </picture>
      ) : (
        <div
          className="flex h-full w-full items-center justify-center font-black tracking-wider text-white"
          style={{ background: `linear-gradient(135deg, ${logoColor || '#6366F1'} 0%, #0f172a 100%)`, fontSize: Math.max(12, Math.round(size * 0.34)) }}
          aria-label={`${name} initials`}
        >
          {initialsOf(name)}
        </div>
      )}
    </div>
  );
}
