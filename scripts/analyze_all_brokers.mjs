import fs from 'fs';
import path from 'path';

// 1. preview-hero brokers
const previewBrokersData = JSON.parse(fs.readFileSync('app/preview-hero/_data/generated/brokers.json', 'utf8'));
const previewBrokers = previewBrokersData.brokers || [];

console.log('=== DATA SOURCE 1: preview-hero/_data/generated/brokers.json ===');
console.log('Total brokers:', previewBrokers.length);

// 2. preview-hero rich data files
const richDir = 'app/preview-hero/_data/generated/brokers-rich';
const richFiles = fs.readdirSync(richDir).filter(f => f.endsWith('.json'));
console.log('=== DATA SOURCE 2: preview-hero/_data/generated/brokers-rich/ ===');
console.log('Total rich json files:', richFiles.length);

// 3. lib/brokers-master-catalog.json
let catalog = [];
if (fs.existsSync('lib/brokers-master-catalog.json')) {
  catalog = JSON.parse(fs.readFileSync('lib/brokers-master-catalog.json', 'utf8'));
  console.log('=== DATA SOURCE 3: lib/brokers-master-catalog.json ===');
  console.log('Total catalog brokers:', catalog.length);
}

// 4. Check core brokers in previewBrokers (e.g. top 25 volume brokers)
const topSample = previewBrokers.slice(0, 15).map(b => ({
  name: b.name,
  slug: b.slug,
  rating: b.rating,
  founded: b.founded,
  minDeposit: b.minDeposit,
  headquarters: b.headquarters,
  jurisdictions: (b.jurisdictions || []).map(j => j.regulator || j.name).slice(0, 3)
}));
console.log('Top 15 sample brokers:', JSON.stringify(topSample, null, 2));

// Check website fields in rich files
let hasWebsiteCount = 0;
let missingWebsite = [];
for (const b of previewBrokers) {
  const richFile = path.join(richDir, `${b.slug}.json`);
  if (fs.existsSync(richFile)) {
    const rich = JSON.parse(fs.readFileSync(richFile, 'utf8'));
    const url = rich.website || (rich.companyProfileData && rich.companyProfileData.website) || b.affiliateUrl;
    if (url) {
      hasWebsiteCount++;
    } else {
      missingWebsite.push(b.slug);
    }
  }
}
console.log(`Brokers with identifiable official/affiliate URL: ${hasWebsiteCount} / ${previewBrokers.length}`);
console.log('Sample missing website:', missingWebsite.slice(0, 10));
