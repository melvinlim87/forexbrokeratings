import ibRaw from '@/components/atlas/features/data/ib.json';
import { partnerIbCodeFor } from '@/lib/rebates-store';

export type AssetClassKey = 'forex' | 'metals' | 'indices' | 'energies' | 'crypto';

export interface IbOfficialEntry {
  s: string;
  n: string;
  types?: string[];
  typesRaw?: string[];
  rates?: string | null;
  published?: boolean | null;
  conditions?: string | null;
  payout?: string | null;
  url?: string | null;
  checkedAt?: string | null;
}

export interface BrokerRebateRateInput {
  accountType: string;
  instrumentClass: string;
  ratePerLot: number;
}

export interface BrokerIbAccountTier {
  accountType: string;
  compensationBasis: 'ecn-commission-share' | 'spread-pip-rebate' | 'turnover-volume-rebate';
  basisLabel: string;
  basisDetail: string;
  /** Base trader rebate per standard Forex lot at 80% Master IB pass-through (20-99 lots/mo). Matches summary.rebateRates! */
  baseForexRebatePerLot: number;
  /** Gross IB commission pool paid by the broker per standard Forex lot before our 80%-85% pass-through. */
  grossMasterIbPoolPerLot: number;
  /** Per-lot trader rebate at 80% base pass-through across each tradable asset class on this broker. */
  assetRates: Record<AssetClassKey, number>;
}

export interface VolumePassThroughTier {
  id: 'starter' | 'active' | 'vip';
  label: string;
  minLots: number;
  maxLots: number | null;
  ibPassThroughPct: number;
  multiplier: number;
}

export interface ResolvedBrokerIbStructure {
  slug: string;
  name: string;
  ibModelHeadline: string;
  ibStructureSummary: string;
  settlementCadence: string;
  subAccountTransferTip: string;
  partnerIbCode: string;
  officialIb: IbOfficialEntry | null;
  accounts: BrokerIbAccountTier[];
  volumeTiers: VolumePassThroughTier[];
}

export const ASSET_CLASS_META: Record<
  AssetClassKey,
  { label: string; shortLabel: string; lotSpec: string; examplePairs: string }
> = {
  forex: {
    label: 'Forex Majors & Minors',
    shortLabel: 'Forex (FX)',
    lotSpec: '100,000 currency units (1.00 std lot)',
    examplePairs: 'EUR/USD, GBP/USD, USD/JPY, AUD/USD',
  },
  metals: {
    label: 'Gold & Spot Metals',
    shortLabel: 'Gold (XAU/USD)',
    lotSpec: '100 troy oz Gold / 5,000 oz Silver',
    examplePairs: 'XAU/USD, XAG/USD',
  },
  indices: {
    label: 'Global Equity Indices',
    shortLabel: 'Indices (US100)',
    lotSpec: 'Standard index CFD lot (10 contracts)',
    examplePairs: 'US100 (Nasdaq), US500, US30, GER40',
  },
  energies: {
    label: 'Crude Oil & Energies',
    shortLabel: 'Crude Oil (WTI)',
    lotSpec: '1,000 barrels (or 10x 100-bbl mini lots)',
    examplePairs: 'XTI/USD (WTI), XBR/USD (Brent)',
  },
  crypto: {
    label: 'Crypto CFDs',
    shortLabel: 'Crypto (BTC)',
    lotSpec: '1 BTC / $100k notional CFD turnover',
    examplePairs: 'BTC/USD, ETH/USD, SOL/USD',
  },
};

export const VOLUME_PASS_THROUGH_TIERS: VolumePassThroughTier[] = [
  {
    id: 'starter',
    label: 'Starter Member',
    minLots: 1,
    maxLots: 19,
    ibPassThroughPct: 75,
    multiplier: 0.9375, // 75 / 80
  },
  {
    id: 'active',
    label: 'Active Pro',
    minLots: 20,
    maxLots: 99,
    ibPassThroughPct: 80,
    multiplier: 1.0, // Exact match with summary.rebateRates at 40 lots/mo!
  },
  {
    id: 'vip',
    label: 'VIP / Algo Desk',
    minLots: 100,
    maxLots: null,
    ibPassThroughPct: 85,
    multiplier: 1.0625, // 85 / 80
  },
];

interface CuratedBrokerIbConfig {
  ibModelHeadline: string;
  ibStructureSummary: string;
  settlementCadence: string;
  subAccountTransferTip: string;
  /** Asset-class multipliers relative to base Forex IB rate (reflecting real broker IB schedules). */
  assetMultipliers: Record<AssetClassKey, number>;
}

const CURATED_IB_CONFIGS: Record<string, CuratedBrokerIbConfig> = {
  pepperstone: {
    ibModelHeadline: 'Master IB ECN Commission Share (Razor) + Spread Rebate (Standard)',
    ibStructureSummary:
      'Pepperstone compensates Master Introducing Brokers via a percentage share of the $7.00 round-turn commission on Razor accounts (MT4/MT5/cTrader/TradingView) and a per-lot pip rebate out of the all-in spread on Standard accounts.',
    settlementCadence: 'Daily IB calculation · Weekly / Monthly wallet payout',
    subAccountTransferTip:
      'Existing Pepperstone user? Log into the Pepperstone Secure Client Area → click "Add Additional Trading Account" and enter Partner IB Code FBR-PEPPERSTONE-2026 in the partner/referral box.',
    assetMultipliers: { forex: 1.0, metals: 1.12, indices: 0.72, energies: 0.9, crypto: 1.15 },
  },
  'ic-markets': {
    ibModelHeadline: 'Raw Spread Commission IB Share ($7 MT4/5 · $6 cTrader) + Standard Pip Rebate',
    ibStructureSummary:
      'IC Markets Global / EU pays partner IB commissions directly from the round-turn ECN commission ($2.00+ Master IB pool on Raw Spread) and up to 0.4 pips IB spread share on Standard accounts.',
    settlementCadence: 'Real-time trade settlement · Instant/Weekly payout',
    subAccountTransferTip:
      'Inside your IC Markets Client Area, open a new Raw Spread or cTrader sub-account or submit an IB Linking Request citing Partner Code FBR-IC-MARKETS-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.1, indices: 0.68, energies: 0.88, crypto: 1.15 },
  },
  exness: {
    ibModelHeadline: 'Automated Partner Revenue Share (Up to 40% of Broker Spread / Commission)',
    ibStructureSummary:
      'Exness calculates partner IB commissions dynamically per closed order (up to 40% of spread revenue on Standard/Pro and commission share on Raw Spread/Zero), credited within 24 hours—with elevated IB points on XAU/USD Gold.',
    settlementCadence: 'Daily automated Exness Partner settlement (24/7)',
    subAccountTransferTip:
      'Open a new MT4/MT5 sub-account under a partner link or request a Partner Change inside Exness Live Chat using Partner Code FBR-EXNESS-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.55, indices: 0.78, energies: 1.05, crypto: 1.3 },
  },
  xm: {
    ibModelHeadline: 'VIP Lot-Point IB Rebate Schedule (Higher Gold XAU/USD Partner Points)',
    ibStructureSummary:
      'XM Group operates a tiered Lot-Point Introducing Broker schedule paying per standard round-turn lot on Standard and Ultra Low accounts, with enhanced per-lot IB rates on XAU/USD (Gold) and major FX pairs.',
    settlementCadence: 'Weekly XM Partner cycle · Zero payout fees',
    subAccountTransferTip:
      'Existing XM clients can click "Open Additional Account" inside the XM Members Area—additional sub-accounts link cleanly under Partner Code FBR-XM-2026 without re-uploading KYC.',
    assetMultipliers: { forex: 1.0, metals: 1.65, indices: 0.75, energies: 1.1, crypto: 1.25 },
  },
  'fp-markets': {
    ibModelHeadline: 'Multi-Tier ECN Commission Share (Raw $6 RT) + Standard STP Pip Rebate',
    ibStructureSummary:
      'FP Markets shares a tiered portion of the $6.00 round-turn ECN commission on Raw accounts and pip-based spread rebates on Standard MT4/MT5/cTrader accounts.',
    settlementCadence: 'Daily IB accrual · Weekly/Monthly disbursement',
    subAccountTransferTip:
      'Log into the FP Markets Client Portal and request an additional sub-account tagged to Partner IB Code FBR-FP-MARKETS-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.18, indices: 0.7, energies: 0.92, crypto: 1.1 },
  },
  ig: {
    ibModelHeadline: 'Institutional Volume & Partner Fee Rebate Allocation',
    ibStructureSummary:
      'IG Group operates structured marketing/partner arrangements alongside direct high-volume multi-asset rebates across Forex Direct (DMA), CFD, and TradingView accounts.',
    settlementCadence: 'Monthly verified volume statement',
    subAccountTransferTip:
      'Register or tag your eligible IG CFD / Forex Direct account ID in our portal prior to funding so volume attribution is logged cleanly.',
    assetMultipliers: { forex: 1.0, metals: 1.15, indices: 0.85, energies: 0.95, crypto: 0.8 },
  },
  'interactive-brokers': {
    ibModelHeadline: 'Tiered Institutional DMA Commission & Turnover Rebate',
    ibStructureSummary:
      'Interactive Brokers prices spot FX from 0.08–0.20 bps ($2.00 min order) with tiered monthly volume fee reductions across FX, CME futures, and global equities.',
    settlementCadence: 'Monthly cleared volume cycle',
    subAccountTransferTip:
      'Link your IBKR Pro account ID inside the calculator below to benchmark net DMA commissions and track partner volume perks.',
    assetMultipliers: { forex: 1.0, metals: 1.05, indices: 0.9, energies: 0.95, crypto: 0.85 },
  },
  vantage: {
    ibModelHeadline: 'CPA / Multi-Tier Master IB Rebate (Raw ECN Comm Share + Standard STP)',
    ibStructureSummary:
      'Vantage Markets pays Master IBs per-lot rebates across Standard STP (pip spread share) and Raw ECN / Pro ECN ($6/$3 RT commission share), with strong XAU/USD Gold multipliers.',
    settlementCadence: 'Daily IB ledger credit · Fast USDT/Wise payout',
    subAccountTransferTip:
      'Inside your Vantage Client Portal, open an Additional Trading Account and enter IB Reference FBR-VANTAGE-2026 in the "Additional Notes / IB" field.',
    assetMultipliers: { forex: 1.0, metals: 1.5, indices: 0.75, energies: 1.05, crypto: 1.2 },
  },
  tickmill: {
    ibModelHeadline: 'Raw Account ($6 RT) Commission Share + Classic Pip IB Rebate',
    ibStructureSummary:
      'Tickmill is renowned among algorithmic scalpers for low $6.00 round-turn Raw commissions ($0.0–0.1 pip EUR/USD) paired with transparent per-lot IB commission sharing.',
    settlementCadence: 'Daily IB accrual · Weekly/Monthly payout',
    subAccountTransferTip:
      'Open a new MT4/MT5 trading account inside your Tickmill Client Area and enter IB Code FBR-TICKMILL-2026 during account creation.',
    assetMultipliers: { forex: 1.0, metals: 1.2, indices: 0.7, energies: 0.95, crypto: 1.05 },
  },
  eightcap: {
    ibModelHeadline: 'Published Partner IB Rebate (Up to 50% of Broker Fees)',
    ibStructureSummary:
      'Eightcap’s official partner programme rebates up to 50% of broker trading fees across Raw ($7 RT) and Standard accounts on MT4, MT5, and TradingView.',
    settlementCadence: 'Monthly / On-demand wallet settlement',
    subAccountTransferTip:
      'Request an additional MT5 or TradingView sub-account in the Eightcap Client Portal tagged to Partner Code FBR-EIGHTCAP-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.25, indices: 0.8, energies: 0.95, crypto: 1.35 },
  },
  axi: {
    ibModelHeadline: 'Master IB Revenue Share (Up to 55% Paid Daily)',
    ibStructureSummary:
      'Axi’s Introducing Broker programme pays up to 55% spread/commission revenue share settled daily across Standard and Pro ($7 RT) MT4/MT5 accounts.',
    settlementCadence: 'Daily IB revenue-share settlement',
    subAccountTransferTip:
      'Open a sub-account inside the Axi Client Portal and specify Introducing Broker Code FBR-AXI-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.35, indices: 0.75, energies: 1.0, crypto: 1.15 },
  },
  gtcfx: {
    ibModelHeadline: 'Multi-Tier Master IB Lot Rebate (Standard, Pro & Raw ECN)',
    ibStructureSummary:
      'GTCFX operates a high-rebate Introducing Broker structure across Standard, Pro, and ECN MT4/MT5 accounts, with premium per-lot partner payouts on XAU/USD Gold and major FX.',
    settlementCadence: 'Daily instant IB settlement · USDT TRC-20 supported',
    subAccountTransferTip:
      'Create an additional MT4/MT5 account inside GTC Client Area under Partner IB Code FBR-GTCFX-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.6, indices: 0.75, energies: 1.1, crypto: 1.2 },
  },
  threetrader: {
    ibModelHeadline: 'Ultra-Low $4 RT Pure Raw ECN IB Points + Raw Zero Rebate',
    ibStructureSummary:
      'ThreeTrader already charges one of the industry’s lowest raw commissions ($4.00 round turn on Pure Raw), and still shares per-lot IB points across FX and XAU/USD.',
    settlementCadence: 'Daily IB point conversion · Weekly cash payout',
    subAccountTransferTip:
      'Open an additional MT4/MT5 account in ThreeTrader Portal linked to Partner Code FBR-THREETRADER-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.3, indices: 0.65, energies: 0.9, crypto: 1.0 },
  },
  taurex: {
    ibModelHeadline: 'Multi-Tier Spread Revenue Share (Up to 80% & Enhanced Gold Lot Rebate)',
    ibStructureSummary:
      'Taurex publishes multi-tier introducer rates up to 80% of spread revenue with elevated per-lot Gold (XAU/USD) partner rebates.',
    settlementCadence: 'Weekly partner settlement',
    subAccountTransferTip:
      'Tag a new MT4/MT5 live account inside the Taurex Portal using Partner Code FBR-TAUREX-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.75, indices: 0.75, energies: 1.1, crypto: 1.15 },
  },
  admirals: {
    ibModelHeadline: 'Published Multi-Tier Revenue Share (Up to 50% Trade · 30% Zero)',
    ibStructureSummary:
      'Admirals publishes partner revenue share of up to 50% on Trade.MT4/MT5 accounts and ~30% commission share on Zero.MT4/MT5 raw-spread accounts.',
    settlementCadence: 'Monthly verified partner ledger',
    subAccountTransferTip:
      'Open a new Trade.MT5 or Zero.MT5 account inside the Admirals Dashboard with Partner Code FBR-ADMIRALS-2026.',
    assetMultipliers: { forex: 1.0, metals: 1.25, indices: 0.8, energies: 0.95, crypto: 1.1 },
  },
};

const IB_LOOKUP = new Map<string, IbOfficialEntry>(
  ((ibRaw as unknown as { brokers?: IbOfficialEntry[] }).brokers ?? []).map((b) => [b.s, b]),
);

function partnerCodeFor(slug: string): string {
  return partnerIbCodeFor(slug);
}

function classifyAccountBasis(
  accountType: string,
  executionType?: string,
  commissionRt?: number | null,
): {
  basis: 'ecn-commission-share' | 'spread-pip-rebate' | 'turnover-volume-rebate';
  basisLabel: string;
  basisDetail: string;
} {
  const lower = accountType.toLowerCase();
  const exLower = (executionType || '').toLowerCase();

  if (/razor|raw|ecn|zero|dma|vip|c-trader|ctrader|pro ecn|pure/.test(lower)) {
    const commText =
      typeof commissionRt === 'number' && commissionRt > 0
        ? `$${commissionRt.toFixed(2)}/lot round-turn commission`
        : 'round-turn ECN commission';
    return {
      basis: 'ecn-commission-share',
      basisLabel: 'ECN Commission Share',
      basisDetail: `Funded from ${commText} paid to Master IB partners — zero markup added to raw spread.`,
    };
  }

  if (/dma|institutional|prime|ibkr/.test(lower) || /dma|exchange/.test(exLower)) {
    return {
      basis: 'turnover-volume-rebate',
      basisLabel: 'DMA Volume Turnover Rebate',
      basisDetail: 'Calculated per $100,000 notional FX/CFD volume cleared through institutional liquidity.',
    };
  }

  return {
    basis: 'spread-pip-rebate',
    basisLabel: 'IB Spread Revenue Share',
    basisDetail: 'Funded out of the broker’s standard built-in spread (0.0 pip extra markup vs direct sign-up).',
  };
}

export function getVolumeTierForLots(totalMonthlyLots: number): VolumePassThroughTier {
  const lots = Math.max(1, totalMonthlyLots);
  if (lots >= 100) return VOLUME_PASS_THROUGH_TIERS[2];
  if (lots >= 20) return VOLUME_PASS_THROUGH_TIERS[1];
  return VOLUME_PASS_THROUGH_TIERS[0];
}

export function resolveBrokerIbStructure(params: {
  slug: string;
  name: string;
  accountTypes: string[];
  defaultAccountType: string;
  rebateRates: BrokerRebateRateInput[];
  executionType?: string;
  commissionRt?: number | null;
}): ResolvedBrokerIbStructure {
  const { slug, name, accountTypes, defaultAccountType, rebateRates, executionType, commissionRt } = params;
  const officialIb = IB_LOOKUP.get(slug) ?? null;
  const curated = CURATED_IB_CONFIGS[slug];
  const partnerIbCode = partnerCodeFor(slug);

  // Determine asset multipliers tailored to this broker's execution & IB model
  const hasRawAccount = accountTypes.some((a) => /razor|raw|ecn|zero/i.test(a));
  const defaultMultipliers: Record<AssetClassKey, number> = curated?.assetMultipliers ?? (
    hasRawAccount
      ? { forex: 1.0, metals: 1.2, indices: 0.72, energies: 0.92, crypto: 1.15 }
      : { forex: 1.0, metals: 1.4, indices: 0.75, energies: 1.0, crypto: 1.2 }
  );

  // Unique account names in priority order
  const uniqueAccounts = Array.from(
    new Set([
      ...(accountTypes.length > 0 ? accountTypes : []),
      ...rebateRates.map((r) => r.accountType),
    ]),
  );
  if (uniqueAccounts.length === 0) uniqueAccounts.push(defaultAccountType || 'Standard');

  const fallbackForexRate =
    rebateRates.find((r) => r.instrumentClass === 'forex')?.ratePerLot ??
    rebateRates[0]?.ratePerLot ??
    3.8;

  const accounts: BrokerIbAccountTier[] = uniqueAccounts.map((acctName) => {
    const rowsForAcct = rebateRates.filter((r) => r.accountType === acctName);
    const fxRow = rowsForAcct.find((r) => r.instrumentClass === 'forex') ?? rowsForAcct[0];
    const baseFx = Number((fxRow?.ratePerLot ?? fallbackForexRate).toFixed(2));
    // At our 80% Active Pro baseline, baseFx = 0.80 * grossMasterIbPoolPerLot
    const grossPool = Number((baseFx / 0.8).toFixed(2));

    // Check if broker JSON explicitly specifies non-forex instrument rates, else use broker IB schedule multipliers
    const explicitRate = (cls: string) =>
      rowsForAcct.find((r) => r.instrumentClass.toLowerCase() === cls)?.ratePerLot;

    const assetRates: Record<AssetClassKey, number> = {
      forex: baseFx,
      metals: Number((explicitRate('metals') ?? explicitRate('gold') ?? baseFx * defaultMultipliers.metals).toFixed(2)),
      indices: Number((explicitRate('indices') ?? baseFx * defaultMultipliers.indices).toFixed(2)),
      energies: Number((explicitRate('energies') ?? explicitRate('commodities') ?? baseFx * defaultMultipliers.energies).toFixed(2)),
      crypto: Number((explicitRate('crypto') ?? baseFx * defaultMultipliers.crypto).toFixed(2)),
    };

    const { basis, basisLabel, basisDetail } = classifyAccountBasis(acctName, executionType, commissionRt);

    return {
      accountType: acctName,
      compensationBasis: basis,
      basisLabel,
      basisDetail,
      baseForexRebatePerLot: baseFx,
      grossMasterIbPoolPerLot: grossPool,
      assetRates,
    };
  });

  // Build broker-specific headline & summary using curated config -> official ib.json -> execution model
  let ibModelHeadline = curated?.ibModelHeadline || '';
  let ibStructureSummary = curated?.ibStructureSummary || '';

  if (!ibModelHeadline) {
    if (officialIb?.types && officialIb.types.length > 0) {
      ibModelHeadline = `${name} Partner Structure: ${officialIb.types.join(' · ')} Rebate Pass-Through`;
    } else if (hasRawAccount) {
      ibModelHeadline = `${name} ECN Commission Share & Standard Spread IB Rebate`;
    } else {
      ibModelHeadline = `${name} Introducing Broker (IB) Lot Rebate Schedule`;
    }
  }

  if (!ibStructureSummary) {
    if (officialIb?.published && officialIb.rates) {
      ibStructureSummary = `Official ${name} partner schedule: ${officialIb.rates}. Our Master IB pass-through returns 75%–85% of accrued per-lot commissions directly to your rebate wallet with zero spread markup.`;
    } else {
      ibStructureSummary = `${name} pays Master Introducing Brokers per closed standard lot out of existing spread or ECN commission revenue. Linking your trading account with Partner Code ${partnerIbCode} returns 75%–85% of that IB pool to you in cash without changing your trading conditions.`;
    }
  }

  const settlementCadence =
    curated?.settlementCadence ||
    (officialIb?.payout ? `${officialIb.payout} · USDT / Wise / PayPal` : 'Daily IB tracking · Weekly/Monthly cash payout');

  const subAccountTransferTip =
    curated?.subAccountTransferTip ||
    `Already have a ${name} login? Open an additional trading sub-account inside your ${name} Client Portal and enter Partner IB Code ${partnerIbCode} (or email ${name} support to link your account ID under our IB group).`;

  return {
    slug,
    name,
    ibModelHeadline,
    ibStructureSummary,
    settlementCadence,
    subAccountTransferTip,
    partnerIbCode,
    officialIb,
    accounts,
    volumeTiers: VOLUME_PASS_THROUGH_TIERS,
  };
}
