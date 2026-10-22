/**
 * A broker's own rating, or null when the data holds none.
 *
 * The pipeline writes null (never scored) or 0 (every sub-score 0) for brokers it could not rate. Neither is a
 * score, so nothing may show, sort or declare one: pages say "Not rated" and leave out rating markup.
 * Same rule as isValidBroker in app/preview-hero/_data/entities.ts, which keeps these brokers out of compare and search.
 */
export function ratingOrNull(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
