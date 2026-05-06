import fs from 'fs';
import path from 'path';

const BROKERS_JSON_PATH = 'app/preview-hero/_data/generated/brokers.json';
const PROP_FIRMS_JSON_PATH = 'app/preview-hero/_data/generated/prop-firms.json';
const BROKERS_RICH_PATH = 'app/preview-hero/_data/generated/brokers-rich';
const PROP_FIRMS_RICH_PATH = 'app/preview-hero/_data/generated/prop-firms-rich';
const LOG_PATH = 'V1-CLEANUP-LOG.md';

const REMOVAL_SLUGS = [
  'revolut', 'robinhood', 'webull', 'etrade', 'fidelity', 'ally-invest', 'merrill-edge', 'zerodha',
  'bybit', 'cryptoaltum', 'cryptoifx', 'wbf-exchange', 'bitdelta', 'boforex',
  'binolla', 'quotex', 'olymp-trade', 'spectre', 'turbobxt',
  'city-credit-capital', 'bric-trade', 'brightwin', 'blackridge', 'algo-affiliates',
  'tastytrade'
];

const PROP_FIRM_RECLASSIFY = [
  'funded-trader', 'city-traders', 'sabio-trade', 'growthnext'
];

async function main() {
  const logEntries: string[] = [`# V1 Data Cleanup Log - ${new Date().toISOString()}\n`];
  logEntries.push(`## Data Modifications\n`);

  // Load data
  const brokersData = JSON.parse(fs.readFileSync(BROKERS_JSON_PATH, 'utf8'));
  const propFirmsData = JSON.parse(fs.readFileSync(PROP_FIRMS_JSON_PATH, 'utf8'));

  const initialBrokerCount = brokersData.brokers.length;
  const initialPropFirmCount = propFirmsData.propFirms.length;

  // 1. Remove non-forex entities and reclassify prop firms
  const filteredBrokers = [];
  
  for (const broker of brokersData.brokers) {
    if (REMOVAL_SLUGS.includes(broker.slug)) {
      logEntries.push(`- [REMOVED] ${broker.name} (${broker.slug})`);
      // Delete rich data if exists
      const richFile = path.join(BROKERS_RICH_PATH, `${broker.slug}.json`);
      if (fs.existsSync(richFile)) {
        fs.unlinkSync(richFile);
        logEntries.push(`  - Deleted rich data: ${broker.slug}.json`);
      }
    } else if (PROP_FIRM_RECLASSIFY.includes(broker.slug)) {
      logEntries.push(`- [RECLASSIFIED] ${broker.name} (${broker.slug}) moved to prop-firms.json`);
      
      // Add to prop firms if not already there
      const existsInProp = propFirmsData.propFirms.find((p: any) => p.slug === broker.slug);
      if (!existsInProp) {
        const newPropFirm = {
          ...broker,
          type: 'prop-firm'
        };
        propFirmsData.propFirms.push(newPropFirm);
      }

      // Move rich data if exists
      const oldRichFile = path.join(BROKERS_RICH_PATH, `${broker.slug}.json`);
      const newRichFile = path.join(PROP_FIRMS_RICH_PATH, `${broker.slug}.json`);
      if (fs.existsSync(oldRichFile)) {
        // If target already exists, backup old one first or just overwrite?
        // Audit says reclassify, so we overwrite if it's a conflict or merge?
        // Let's just move it, rename if conflict.
        if (fs.existsSync(newRichFile)) {
           const backupPath = path.join(PROP_FIRMS_RICH_PATH, `${broker.slug}.old.json`);
           fs.renameSync(newRichFile, backupPath);
           logEntries.push(`  - Conflict detected: Moved existing ${broker.slug}.json to .old.json`);
        }
        fs.renameSync(oldRichFile, newRichFile);
        logEntries.push(`  - Moved rich data: ${broker.slug}.json to prop-firms-rich/`);
      }
    } else {
      filteredBrokers.push(broker);
    }
  }

  brokersData.brokers = filteredBrokers;

  logEntries.push(`\n## Summary`);
  logEntries.push(`- Brokers: ${initialBrokerCount} → ${brokersData.brokers.length}`);
  logEntries.push(`- Prop Firms: ${initialPropFirmCount} → ${propFirmsData.propFirms.length}`);

  // Save files
  fs.writeFileSync(BROKERS_JSON_PATH, JSON.stringify(brokersData, null, 2));
  fs.writeFileSync(PROP_FIRMS_JSON_PATH, JSON.stringify(propFirmsData, null, 2));
  fs.writeFileSync(LOG_PATH, logEntries.join('\n'));

  console.log('Cleanup complete. See V1-CLEANUP-LOG.md for details.');
}

main().catch(console.error);
