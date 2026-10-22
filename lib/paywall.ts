/**
 * Structured data for pages with free-membership sections (components/atlas/MemberGate.tsx).
 * Google's paywalled-content guidance: mark the gated parts so indexing them isn't seen as cloaking.
 * Kept in a plain module so server components can spread it into their JSON-LD.
 */
export const PAYWALL_LD = {
  isAccessibleForFree: false,
  hasPart: { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: '.member-only' },
} as const;
