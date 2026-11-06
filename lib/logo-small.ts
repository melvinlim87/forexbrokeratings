// Right-sized logo files. scripts/make-small-logos.py writes public/logos/sm/<file> (128 px, same format) and
// public/logos/sm/<file>.webp for every raster logo. Components use them for icon-sized logos (up to about 64 CSS px
// at 2x) and fall back to the original if the small copy fails to load.

/** Small copies of a local raster logo, or null (SVGs, remote logos, anything that is not /logos/<file>). */
export function smallLogo(src: string | null | undefined): { webp: string; fallback: string } | null {
  if (!src) return null;
  const m = /^\/logos\/([^/?#]+\.(?:png|jpe?g))$/i.exec(src);
  if (!m) return null;
  return { webp: `/logos/sm/${m[1]}.webp`, fallback: `/logos/sm/${m[1]}` };
}

/** Icon-sized use: true when a 128 px copy is sharp enough at this CSS size. */
export const useSmallLogo = (cssSize: number) => cssSize <= 64;
