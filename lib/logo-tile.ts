import tiles from './logo-tiles.json';

// Logo marks that are (mostly) light artwork vanish on the default white tile, so they sit on a dark one.
// The list is produced by the logo audit (data-validation/logo-audit) and written by apply-validation.js.
export type LogoTile = 'light' | 'dark';

export function logoTileOf(logo: string | null | undefined, explicit?: string | null): LogoTile {
  if (explicit === 'dark' || explicit === 'light') return explicit;
  return logo && (tiles as Record<string, string>)[logo] === 'dark' ? 'dark' : 'light';
}

export const LOGO_TILE_BG: Record<LogoTile, string> = { light: '#ffffff', dark: '#0f172a' };
