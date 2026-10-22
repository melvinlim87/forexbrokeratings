import fs from 'fs';
import path from 'path';

const BROKERS_JSON_PATH = 'app/preview-hero/_data/generated/brokers.json';
const BROKERS_RICH_DIR = 'app/preview-hero/_data/generated/brokers-rich';

const brokersData = JSON.parse(fs.readFileSync(BROKERS_JSON_PATH, 'utf8'));
const brokers = brokersData.brokers;

const patches = {
  'ic-markets': {
    addPlatforms: ['TradingView']
  },
  'pepperstone': {
    minDeposit: 0,
    addPlatforms: ['TradingView']
  },
  'admiral-markets': {
    minDeposit: 1,
    affiliateUrl: 'https://www.admirals.com'
  },
  'xm': {
    minDeposit: 5,
    addPlatforms: ['TradingView']
  },
  'fp-markets': {
    addPlatforms: ['TradingView']
  },
  'blackbull-markets': {
    founded: '2014',
    addPlatforms: ['cTrader']
  },
  'fxpro': {
    founded: '2006'
  },
  'swissquote': {
    founded: '1996',
    addPlatforms: ['TradingView']
  },
  'hf-markets': {
    affiliateUrl: 'https://www.hfm.com'
  },
  'capital-com': {
    addPlatforms: ['TradingView']
  },
  'easymarkets': {
    affiliateUrl: 'https://www.easymarkets.com'
  },
  'vt-markets': {
    founded: '2015',
    minDeposit: 50
  }
};

let patchedCount = 0;

for (const [slug, patch] of Object.entries(patches)) {
  // 1. Update in brokers.json
  const bIndex = brokers.findIndex(b => b.slug === slug);
  if (bIndex !== -1) {
    const b = brokers[bIndex];
    if (patch.minDeposit !== undefined) b.minDeposit = patch.minDeposit;
    if (patch.founded !== undefined) b.founded = patch.founded;
    if (patch.affiliateUrl !== undefined) b.affiliateUrl = patch.affiliateUrl;
    if (patch.addPlatforms) {
      b.platforms = Array.from(new Set([...(b.platforms || []), ...patch.addPlatforms]));
    }
    b.lastVerified = '2026-09-13';
    patchedCount++;
    console.log(`[Patched brokers.json] ${slug}`);
  }

  // 2. Update in brokers-rich/{slug}.json
  const richPath = path.join(BROKERS_RICH_DIR, `${slug}.json`);
  if (fs.existsSync(richPath)) {
    try {
      const rich = JSON.parse(fs.readFileSync(richPath, 'utf8'));
      if (patch.minDeposit !== undefined) rich.minDeposit = patch.minDeposit;
      if (patch.founded !== undefined) rich.founded = patch.founded;
      if (patch.affiliateUrl !== undefined) {
        rich.affiliateUrl = patch.affiliateUrl;
        if (rich.companyProfileData) rich.companyProfileData.website = patch.affiliateUrl;
      }
      if (patch.addPlatforms) {
        rich.platforms = Array.from(new Set([...(rich.platforms || []), ...patch.addPlatforms]));
      }
      rich.lastVerified = '2026-09-13';
      fs.writeFileSync(richPath, JSON.stringify(rich, null, 2));
      console.log(`[Patched rich json] ${slug}.json`);
    } catch (e) {
      console.error(`Error patching rich file for ${slug}:`, e.message);
    }
  }
}

// Write back brokers.json
fs.writeFileSync(BROKERS_JSON_PATH, JSON.stringify(brokersData, null, 2));
console.log(`Successfully applied verified patches to ${patchedCount} brokers.`);
