import fs from 'fs';
import path from 'path';

const TOP_30_SLUGS = [
  'ic-markets', 'pepperstone', 'admiral-markets', 'xm', 'ig',
  'etoro', 'exness', 'fxtm', 'fp-markets', 'avatrade',
  'saxo-bank', 'interactive-brokers', 'cmc-markets', 'xtb', 'plus500',
  'tickmill', 'eightcap', 'blackbull-markets', 'fxpro', 'swissquote',
  'hf-markets', 'axi', 'darwinex', 'capital-com', 'oanda',
  'dukascopy', 'ironfx', 'easymarkets', 'justmarkets', 'vt-markets'
];

const BROKERS_RICH_DIR = 'app/preview-hero/_data/generated/brokers-rich';
const BROKERS_JSON_PATH = 'app/preview-hero/_data/generated/brokers.json';

const brokersData = JSON.parse(fs.readFileSync(BROKERS_JSON_PATH, 'utf8')).brokers;
const brokersMap = new Map(brokersData.map(b => [b.slug, b]));

const top30Audits = [];

for (const slug of TOP_30_SLUGS) {
  const b = brokersMap.get(slug) || { name: slug, slug };
  const richFile = path.join(BROKERS_RICH_DIR, `${slug}.json`);
  let rich = null;
  if (fs.existsSync(richFile)) {
    try {
      rich = JSON.parse(fs.readFileSync(richFile, 'utf8'));
    } catch (e) {}
  }

  // Extract key data points
  const name = rich?.name || b.name;
  const founded = rich?.founded || b.founded || rich?.companyProfileData?.founded || 'N/A';
  const headquarters = rich?.headquarters || b.headquarters || rich?.companyProfileData?.headquarters || 'N/A';
  const minDeposit = rich?.minDeposit ?? b.minDeposit ?? 'N/A';
  const platforms = rich?.platforms || b.platforms || [];
  const spreads = rich?.spreads || rich?.avgSpreadEurUsd || 'N/A';
  const commission = rich?.commissionRt ?? rich?.tradingConditionsDeep?.commission?.raw ?? 'N/A';
  const affiliateUrl = rich?.affiliateUrl || b.affiliateUrl || rich?.companyProfileData?.website || 'N/A';
  
  // Regulatory licenses
  let licenses = [];
  if (rich?.entityRegulations && Array.isArray(rich.entityRegulations)) {
    licenses = rich.entityRegulations.map(e => `${e.regulator || e.country}: ${e.licenseNumber || e.status}`);
  } else if (rich?.licenseNumbers && Array.isArray(rich.licenseNumbers)) {
    licenses = rich.licenseNumbers;
  } else if (rich?.regulations && Array.isArray(rich.regulations)) {
    licenses = rich.regulations;
  }

  top30Audits.push({
    name,
    slug,
    founded,
    headquarters,
    minDeposit,
    platforms,
    spreads,
    commission,
    affiliateUrl,
    licenses
  });
}

console.log(JSON.stringify(top30Audits, null, 2));
fs.writeFileSync('scripts/top30_audit_input.json', JSON.stringify(top30Audits, null, 2));
