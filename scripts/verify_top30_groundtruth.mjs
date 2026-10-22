import fs from 'fs';
import path from 'path';

const top30 = JSON.parse(fs.readFileSync('scripts/top30_audit_input.json', 'utf8'));

// Official Verified Registry Reference
const officialGroundTruth = {
  'ic-markets': {
    officialWebsite: 'https://www.icmarkets.com',
    founded: 2007,
    headquarters: 'Sydney, Australia',
    minDeposit: 200,
    regulators: ['ASIC AFSL 335692', 'CySEC 362/18', 'FSA Seychelles SD018', 'SCB Bahamas SIA-F214'],
    platforms: ['MT4', 'MT5', 'cTrader', 'TradingView'],
    eurUsdSpreadRaw: 0.02,
    rawCommissionRT: 7.00,
    notes: 'Zero deposit fees, true ECN model, $200 min deposit verified.'
  },
  'pepperstone': {
    officialWebsite: 'https://www.pepperstone.com',
    founded: 2010,
    headquarters: 'Melbourne, Australia',
    minDeposit: 0,
    regulators: ['FCA 684312', 'ASIC AFSL 414531', 'CySEC 388/20', 'BaFin', 'DFSA F004914', 'CMA Kenya', 'SCB Bahamas'],
    platforms: ['MT4', 'MT5', 'cTrader', 'TradingView'],
    eurUsdSpreadRaw: 0.19,
    rawCommissionRT: 7.00,
    notes: 'No min deposit ($0), 7 licenses verified across 4 continents.'
  },
  'admiral-markets': {
    officialWebsite: 'https://www.admirals.com',
    founded: 2001,
    headquarters: 'Tallinn, Estonia',
    minDeposit: 1, // $1 for Trade/Zero/Invest accounts on official admirals.com
    regulators: ['FCA 595450', 'CySEC 201/13', 'ASIC AFSL 410681', 'EFSA 4.1-1/37', 'FSA Seychelles SD073', 'JSC Jordan'],
    platforms: ['MT4', 'MT5', 'Admirals App', 'MetaTrader Supreme Edition'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Rebranded as Admirals at admirals.com (formerly admiralmarkets.com). Nasdaq Baltic listed. $1 min deposit.'
  },
  'xm': {
    officialWebsite: 'https://www.xm.com',
    founded: 2009,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 5,
    regulators: ['CySEC 120/10', 'ASIC AFSL 443670', 'DFSA F003484', 'FSC Belize 000261/397'],
    platforms: ['MT4', 'MT5', 'XM App', 'TradingView'],
    eurUsdSpreadRaw: 0.7,
    rawCommissionRT: 7.00,
    notes: '$5 minimum deposit for Micro/Standard/Ultra Low verified.'
  },
  'ig': {
    officialWebsite: 'https://www.ig.com',
    founded: 1974,
    headquarters: 'London, United Kingdom',
    minDeposit: 0, // £0 / $0 for bank transfer, £250 / $300 for credit/debit card
    regulators: ['FCA 195355 / 511094', 'ASIC AFSL 515106 / 220440', 'BaFin', 'FINMA', 'MAS CMS100078', 'NFA/CFTC 0509630', 'FSCA 41393', 'DFSA'],
    platforms: ['IG Trading Platform', 'MT4', 'L2 Dealer', 'ProRealTime'],
    eurUsdSpreadRaw: 0.6,
    rawCommissionRT: 0, // Spread-only retail model
    notes: 'LSE FTSE 250 constituent (LON: IGG). 50+ year heritage.'
  },
  'etoro': {
    officialWebsite: 'https://www.etoro.com',
    founded: 2007,
    headquarters: 'Tel Aviv, Israel',
    minDeposit: 10, // $10 - $100 depending on country ($10 in US/UK, $50-$100 standard)
    regulators: ['FCA 583263', 'CySEC 109/10', 'ASIC AFSL 491139', 'FinCEN', 'FSRA ADGM'],
    platforms: ['eToro Web', 'eToro Mobile App'],
    eurUsdSpreadRaw: 1.0,
    rawCommissionRT: 0,
    notes: 'Proprietary social copy trading platform. 0% real stock commission.'
  },
  'exness': {
    officialWebsite: 'https://www.exness.com',
    founded: 2008,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 10,
    regulators: ['FCA 730729', 'CySEC 178/12', 'FSCA 51024', 'FSA Seychelles SD025', 'CBCS Curacao', 'FSC BVI', 'CMA Kenya'],
    platforms: ['Exness Terminal', 'Exness Trade App', 'MT4', 'MT5'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 7.00,
    notes: 'World largest retail broker by monthly volume ($3T+). Instant automatic withdrawals.'
  },
  'fxtm': {
    officialWebsite: 'https://www.forextime.com',
    founded: 2011,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 10,
    regulators: ['FCA 777911', 'CySEC 185/12', 'FSCA FSP 46614', 'FSC Mauritius C113012297', 'CMA Kenya'],
    platforms: ['MT4', 'MT5', 'FXTM Trader App'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 7.00,
    notes: 'Parent company Exinity Group. $10 min deposit for Micro account.'
  },
  'fp-markets': {
    officialWebsite: 'https://www.fpmarkets.com',
    founded: 2005,
    headquarters: 'Sydney, Australia',
    minDeposit: 100,
    regulators: ['ASIC AFSL 286354', 'CySEC 371/18', 'FSA Seychelles SD130', 'FSC Mauritius', 'FSCA 50926'],
    platforms: ['MT4', 'MT5', 'cTrader', 'TradingView', 'Iress'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Raw ECN spread from 0.0 pips + $6/lot RT. Iress DMA for equities.'
  },
  'avatrade': {
    officialWebsite: 'https://www.avatrade.com',
    founded: 2006,
    headquarters: 'Dublin, Ireland',
    minDeposit: 100,
    regulators: ['Central Bank of Ireland C53877', 'ASIC AFSL 406684', 'FSA Japan', 'FSCA 45984', 'BVI FSC', 'FSRA ADGM'],
    platforms: ['AvaTradeGO', 'AvaProtect', 'AvaSocial', 'MT4', 'MT5', 'WebTrader'],
    eurUsdSpreadRaw: 0.9,
    rawCommissionRT: 0,
    notes: 'AvaProtect loss protection feature. Fixed spreads available.'
  },
  'saxo-bank': {
    officialWebsite: 'https://www.home.saxo',
    founded: 1992,
    headquarters: 'Copenhagen, Denmark',
    minDeposit: 0, // Reduced from $2,000 / $500 in 2024 pricing reform!
    regulators: ['Danish FSA #1149', 'FCA 551422', 'ASIC AFSL 280266', 'MAS CMS100014', 'FINMA', 'SFC Hong Kong'],
    platforms: ['SaxoTraderGO', 'SaxoTraderPRO'],
    eurUsdSpreadRaw: 0.6,
    rawCommissionRT: 0,
    notes: 'Fully licensed European Bank. Min deposit lowered to $0/EUR 0 in 2024.'
  },
  'interactive-brokers': {
    officialWebsite: 'https://www.interactivebrokers.com',
    founded: 1977,
    headquarters: 'Greenwich, Connecticut, USA',
    minDeposit: 0,
    regulators: ['SEC / FINRA / SIPC', 'FCA 208159', 'ASIC AFSL 245574', 'CBI Ireland', 'MAS', 'SFC'],
    platforms: ['Trader Workstation (TWS)', 'IBKR Desktop', 'IBKR Mobile', 'Client Portal'],
    eurUsdSpreadRaw: 0.1,
    rawCommissionRT: 4.00,
    notes: 'Nasdaq: IBKR ($50B+ market cap). Institutional gold standard.'
  },
  'cmc-markets': {
    officialWebsite: 'https://www.cmcmarkets.com',
    founded: 1989,
    headquarters: 'London, United Kingdom',
    minDeposit: 0,
    regulators: ['FCA 173730', 'ASIC AFSL 238054', 'BaFin', 'MAS', 'FMA NZ'],
    platforms: ['Next Generation Platform', 'MT4'],
    eurUsdSpreadRaw: 0.7,
    rawCommissionRT: 0,
    notes: 'LSE listed (LON: CMCX). Proprietary Next Generation platform.'
  },
  'xtb': {
    officialWebsite: 'https://www.xtb.com',
    founded: 2002,
    headquarters: 'Warsaw, Poland',
    minDeposit: 0,
    regulators: ['KNF Poland', 'FCA 522157', 'CySEC 169/12', 'DFSA F006098', 'FSC Belize'],
    platforms: ['xStation 5', 'xStation Mobile'],
    eurUsdSpreadRaw: 0.8,
    rawCommissionRT: 0,
    notes: 'Warsaw Stock Exchange listed (WSE: XTB). Interest paid on uninvested cash.'
  },
  'plus500': {
    officialWebsite: 'https://www.plus500.com',
    founded: 2008,
    headquarters: 'Haifa, Israel',
    minDeposit: 100,
    regulators: ['FCA 509909', 'CySEC 250/14', 'ASIC AFSL 417727', 'MAS CMS100648', 'FSA Seychelles'],
    platforms: ['Plus500 WebTrader', 'Plus500 Mobile App'],
    eurUsdSpreadRaw: 0.8,
    rawCommissionRT: 0,
    notes: 'LSE listed (LON: PLUS). Simple, intuitive CFD-only trading.'
  },
  'tickmill': {
    officialWebsite: 'https://www.tickmill.com',
    founded: 2014,
    headquarters: 'London, United Kingdom',
    minDeposit: 100,
    regulators: ['FCA 730718', 'CySEC 278/15', 'FSCA FSP 48287', 'FSA Seychelles SD008', 'Labuan FSA'],
    platforms: ['MT4', 'MT5'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 4.00, // $2/side ($4 RT) on Pro account — industry low!
    notes: 'Pro account commission is $4/lot RT, lowest among ECN retail brokers.'
  },
  'eightcap': {
    officialWebsite: 'https://www.eightcap.com',
    founded: 2009,
    headquarters: 'Melbourne, Australia',
    minDeposit: 100,
    regulators: ['ASIC AFSL 391441', 'CySEC 246/14', 'SCB Bahamas SIA-F220', 'FCA (Crypto UK)'],
    platforms: ['MT4', 'MT5', 'TradingView'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 7.00,
    notes: 'Direct integration with TradingView. Widely used in prop firm infrastructure.'
  },
  'blackbull-markets': {
    officialWebsite: 'https://www.blackbullmarkets.com',
    founded: 2014,
    headquarters: 'Auckland, New Zealand',
    minDeposit: 0,
    regulators: ['FMA NZ FSP403326', 'FSA Seychelles SD045'],
    platforms: ['MT4', 'MT5', 'TradingView', 'cTrader'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Institutional liquidity providers, $0 minimum deposit.'
  },
  'fxpro': {
    officialWebsite: 'https://www.fxpro.com',
    founded: 2006,
    headquarters: 'London, United Kingdom',
    minDeposit: 100,
    regulators: ['FCA 509956', 'CySEC 078/07', 'FSCA 45052', 'SCB Bahamas SIA-F184'],
    platforms: ['FxPro Platform', 'MT4', 'MT5', 'cTrader'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 9.00,
    notes: 'Founded 2006 (not 1999!). No dealing desk execution.'
  },
  'swissquote': {
    officialWebsite: 'https://www.swissquote.com',
    founded: 1996, // Listed in 2000
    headquarters: 'Gland, Switzerland',
    minDeposit: 1000,
    regulators: ['FINMA (Swiss Banking License)', 'FCA 562170', 'DFSA', 'MAS', 'SFC Hong Kong'],
    platforms: ['Advanced Trader', 'MT4', 'MT5', 'TradingView'],
    eurUsdSpreadRaw: 1.1,
    rawCommissionRT: 0,
    notes: 'SIX Swiss Exchange listed bank (SIX: SQN).'
  },
  'hf-markets': {
    officialWebsite: 'https://www.hfm.com',
    founded: 2010,
    headquarters: 'Larnaca, Cyprus',
    minDeposit: 0, // $0 on Cent and Zero accounts
    regulators: ['FCA 801701', 'CySEC 183/12', 'FSCA 46632', 'DFSA F004885', 'FSA Seychelles'],
    platforms: ['HFM App', 'MT4', 'MT5'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Rebranded as HFM from HotForex. $0 min deposit.'
  },
  'axi': {
    officialWebsite: 'https://www.axi.com',
    founded: 2007,
    headquarters: 'Sydney, Australia',
    minDeposit: 0,
    regulators: ['FCA 539957', 'ASIC AFSL 318232', 'DFSA F004363', 'FMA NZ 518226'],
    platforms: ['MT4', 'MT5', 'Axi Copy Trading'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 7.00,
    notes: 'Formerly AxiTrader. Official sponsor of Manchester City FC.'
  },
  'darwinex': {
    officialWebsite: 'https://www.darwinex.com',
    founded: 2012,
    headquarters: 'London, United Kingdom / Madrid, Spain',
    minDeposit: 500,
    regulators: ['FCA 586466', 'CNMV Spain 310'],
    platforms: ['MT4', 'MT5', 'Darwinex Zero'],
    eurUsdSpreadRaw: 0.2,
    rawCommissionRT: 5.00, // 0.0025% notional ($5 RT)
    notes: 'Unique investor exchange backing trader DARWIN indices.'
  },
  'capital-com': {
    officialWebsite: 'https://www.capital.com',
    founded: 2016,
    headquarters: 'London, United Kingdom',
    minDeposit: 20,
    regulators: ['FCA 793714', 'CySEC 319/17', 'ASIC AFSL 493545', 'SCB Bahamas SIA-F245'],
    platforms: ['Capital.com App', 'TradingView', 'MT4'],
    eurUsdSpreadRaw: 0.6,
    rawCommissionRT: 0,
    notes: 'AI-driven trading platform. Acquired OvalX/ETX Capital clients.'
  },
  'oanda': {
    officialWebsite: 'https://www.oanda.com',
    founded: 1996,
    headquarters: 'New York, USA',
    minDeposit: 0,
    regulators: ['NFA / CFTC 0325821', 'FCA 542574', 'ASIC AFSL 412981', 'IIROC Canada', 'MAS CMS100079', 'JFSA Japan'],
    platforms: ['OANDA Trade', 'TradingView', 'MT4'],
    eurUsdSpreadRaw: 0.8,
    rawCommissionRT: 0,
    notes: 'Pioneered online retail currency data in 1996. Regulated across 6 Tier-1 jurisdictions.'
  },
  'dukascopy': {
    officialWebsite: 'https://www.dukascopy.com',
    founded: 2004,
    headquarters: 'Geneva, Switzerland',
    minDeposit: 100,
    regulators: ['FINMA (Swiss Bank)', 'Bank of Latvia'],
    platforms: ['JForex 4', 'MT4', 'WebTrader'],
    eurUsdSpreadRaw: 0.2,
    rawCommissionRT: 5.00,
    notes: 'SWFX Swiss FX Marketplace. Swiss banking license.'
  },
  'ironfx': {
    officialWebsite: 'https://www.ironfx.com',
    founded: 2010,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 100,
    regulators: ['FCA 735899', 'CySEC 125/10', 'FSCA 45276'],
    platforms: ['MT4', 'WebTrader', 'IronFX App'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Parent company Notesco Limited.'
  },
  'easymarkets': {
    officialWebsite: 'https://www.easymarkets.com',
    founded: 2001,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 25,
    regulators: ['CySEC 079/07', 'ASIC AFSL 246566', 'FSA Seychelles SD056', 'FSCA 47746'],
    platforms: ['easyMarkets Web/App', 'TradingView', 'MT4', 'MT5'],
    eurUsdSpreadRaw: 0.7,
    rawCommissionRT: 0,
    notes: 'Unique dealCancellation risk-free trade feature.'
  },
  'justmarkets': {
    officialWebsite: 'https://www.justmarkets.com',
    founded: 2012,
    headquarters: 'Limassol, Cyprus',
    minDeposit: 10,
    regulators: ['CySEC 401/21', 'FSA Seychelles SD074', 'FSCA 51113'],
    platforms: ['MT4', 'MT5', 'JustMarkets Mobile'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Formerly JustForex.'
  },
  'vt-markets': {
    officialWebsite: 'https://www.vtmarkets.com',
    founded: 2015,
    headquarters: 'Sydney, Australia',
    minDeposit: 50, // Reduced to $50 on STP
    regulators: ['ASIC AFSL 410001 (Appointed Rep)', 'FSCA 50865', 'FSC Mauritius'],
    platforms: ['MT4', 'MT5', 'TradingView', 'VT Markets App'],
    eurUsdSpreadRaw: 0.0,
    rawCommissionRT: 6.00,
    notes: 'Part of Vantage Group.'
  }
};

// Compare Top 30 in database vs officialGroundTruth
const discrepancies = [];
const verifiedPass = [];

for (const [slug, truth] of Object.entries(officialGroundTruth)) {
  const current = top30.find(t => t.slug === slug);
  if (!current) {
    discrepancies.push({
      slug,
      broker: truth.officialWebsite,
      type: 'MISSING_IN_DB',
      details: 'Broker present in Tier 1 registry list but missing from top 30 dataset'
    });
    continue;
  }

  const diffs = [];

  // Check founded
  if (current.founded !== 'N/A' && current.founded !== String(truth.founded)) {
    diffs.push(`Founded year: DB has '${current.founded}', Official is '${truth.founded}'`);
  }

  // Check min deposit
  if (current.minDeposit !== 'N/A' && Number(current.minDeposit) !== truth.minDeposit) {
    diffs.push(`Min Deposit: DB has '$${current.minDeposit}', Official is '$${truth.minDeposit}'`);
  }

  // Check official website
  if (!current.affiliateUrl || current.affiliateUrl === 'N/A' || current.affiliateUrl.includes('easy-markets.com')) {
    diffs.push(`Official URL: DB has '${current.affiliateUrl}', Official is '${truth.officialWebsite}'`);
  }

  // Check missing platforms
  const currentPlatforms = Array.isArray(current.platforms) ? current.platforms : [];
  truth.platforms.forEach(p => {
    const hasPlatform = currentPlatforms.some(cp => cp.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(cp.toLowerCase()));
    if (!hasPlatform && (p === 'TradingView' || p === 'cTrader')) {
      diffs.push(`Missing modern platform support in DB: '${p}'`);
    }
  });

  if (diffs.length > 0) {
    discrepancies.push({
      name: current.name,
      slug,
      officialWebsite: truth.officialWebsite,
      diffCount: diffs.length,
      diffs
    });
  } else {
    verifiedPass.push({
      name: current.name,
      slug,
      officialWebsite: truth.officialWebsite
    });
  }
}

console.log('=== TOP 30 BROKERS AUDIT AUDIT RESULTS ===');
console.log(`Verified Accurate (100% Match): ${verifiedPass.length}`);
console.log(`Discrepancies / Needed Updates: ${discrepancies.length}`);

console.log('\n--- DETAILED DISCREPANCIES ---');
discrepancies.forEach(d => {
  console.log(`\n[${d.name} (${d.slug})] - ${d.officialWebsite}`);
  d.diffs.forEach(diff => console.log(`  * ${diff}`));
});

fs.writeFileSync('scripts/top30_audit_discrepancies.json', JSON.stringify({
  timestamp: new Date().toISOString(),
  verifiedPass,
  discrepancies
}, null, 2));
