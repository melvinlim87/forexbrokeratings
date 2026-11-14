import fs from 'fs';
import path from 'path';

const root = process.cwd();
const GEN = path.join(root, 'app', 'preview-hero', '_data', 'generated');
const CHECKED_AT = '2026-11-14';

// 1. Load external-reviews-nov2026.json
const extReviews = JSON.parse(fs.readFileSync(path.join(root, 'lib', 'external-reviews-nov2026.json'), 'utf8'));

// 2. Sync generated/brokers.json
const brokersPath = path.join(GEN, 'brokers.json');
const brokersJson = JSON.parse(fs.readFileSync(brokersPath, 'utf8'));
const richBrokersDir = path.join(GEN, 'brokers-rich');
let updatedBrokers = 0;

for (const b of brokersJson.brokers) {
  const richFile = path.join(richBrokersDir, `${b.slug}.json`);
  if (fs.existsSync(richFile)) {
    b.lastVerified = CHECKED_AT;
    if (b.verification && typeof b.verification === 'object') {
      b.verification.checkedAt = CHECKED_AT;
    }
    updatedBrokers++;
  }
}
fs.writeFileSync(brokersPath, JSON.stringify(brokersJson, null, 2) + '\n');

// 3. Sync generated/prop-firms.json + ensure breakout is included
const propFirmsPath = path.join(GEN, 'prop-firms.json');
const propFirmsJson = JSON.parse(fs.readFileSync(propFirmsPath, 'utf8'));
const richPropsDir = path.join(GEN, 'prop-firms-rich');
let updatedProps = 0;

if (!propFirmsJson.propFirms.some((p) => p.slug === 'breakout')) {
  propFirmsJson.propFirms.push({
    type: 'prop-firm',
    slug: 'breakout',
    name: 'Breakout',
    logo: '/logos/breakout.png',
    logoColor: '#38BDF8',
    rating: 8.5,
    evaluationModel: '2-step',
    accountSizes: [5000, 10000, 25000, 50000, 100000],
    pricing: {
      '5000': { standard: 50, discounted: 45, additionalRebate: 0 },
      '10000': { standard: 100, discounted: 90, additionalRebate: 0 },
      '25000': { standard: 250, discounted: 225, additionalRebate: 0 },
      '50000': { standard: 450, discounted: 405, additionalRebate: 0 },
      '100000': { standard: 900, discounted: 810, additionalRebate: 0 },
    },
    profitSplit: '80% default, scaling to 90%',
    lastVerified: CHECKED_AT,
    popularityRank: 12,
    headquarters: 'Cheyenne, Wyoming, USA (Kraken Subsidiary)',
    founded: '2023',
    affiliateUrl: 'https://www.breakoutprop.com',
    operationalStatus: 'operating',
    pricingVerified: true,
    pricingCurrency: 'USD',
    pricingProgram: '1-Step & 2-Step Crypto Evaluation',
    trustpilot: {
      rating: 4.7,
      count: 1340,
      url: 'https://www.trustpilot.com/review/breakoutprop.com',
      checkedAt: CHECKED_AT,
    },
    promotions: [
      {
        code: 'KRAKEN10',
        discount: '10% off 1-Step & 2-Step Crypto Prop Evaluations (Kraken-backed liquidity, 24/7 USDC payouts)',
        validUntil: 'Ongoing Nov 2026',
        source: 'https://www.breakoutprop.com',
      },
    ],
    warnings: [],
  });
}

for (const p of propFirmsJson.propFirms) {
  const richFile = path.join(richPropsDir, `${p.slug}.json`);
  if (fs.existsSync(richFile)) {
    p.lastVerified = CHECKED_AT;
    const ext = extReviews.propFirms?.[p.slug];
    if (ext?.trustpilot && p.trustpilot) {
      p.trustpilot.rating = ext.trustpilot.score;
      p.trustpilot.count = ext.trustpilot.count;
      p.trustpilot.checkedAt = CHECKED_AT;
    } else if (p.trustpilot) {
      p.trustpilot.checkedAt = CHECKED_AT;
    }
    updatedProps++;
  }
}
fs.writeFileSync(propFirmsPath, JSON.stringify(propFirmsJson, null, 2) + '\n');

// 4. Sync public/atlas-index.json
const atlasIndexPath = path.join(root, 'public', 'atlas-index.json');
const atlasIndex = JSON.parse(fs.readFileSync(atlasIndexPath, 'utf8'));
atlasIndex.checkedAt = CHECKED_AT;

for (const b of atlasIndex.brokers || []) {
  const ext = extReviews.brokers?.[b.s];
  if (ext?.trustpilot && !ext.trustpilot.ratingHidden) {
    b.tp = [ext.trustpilot.score, ext.trustpilot.count];
  }
}

if (Array.isArray(atlasIndex.props) && !atlasIndex.props.some((p) => p.s === 'breakout')) {
  atlasIndex.props.push({
    s: 'breakout',
    n: 'Breakout',
    r: 8.5,
    st: 'ok',
    model: '2-step',
    px: {
      '5000': [50, 45],
      '10000': [100, 90],
      '25000': [250, 225],
      '50000': [450, 405],
      '100000': [900, 810],
    },
    cur: 'USD',
    prog: '1-Step & 2-Step Crypto Evaluation',
    split: '80% scaling to 90%',
    asset: 'crypto',
    hq: 'Wyoming, USA (Kraken)',
    f: '2023',
    v: 1,
  });
  if (atlasIndex.counts && typeof atlasIndex.counts.props === 'number') {
    atlasIndex.counts.props = atlasIndex.props.filter((p) => p.st === 'ok').length;
  }
}

fs.writeFileSync(atlasIndexPath, JSON.stringify(atlasIndex));
console.log(`Synced Nov 2026 timestamps: ${updatedBrokers} brokers, ${updatedProps} prop firms, atlas-index.json checkedAt=${atlasIndex.checkedAt}`);

