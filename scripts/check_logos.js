const fs = require('fs');
const path = require('path');

const bData = JSON.parse(fs.readFileSync('app/preview-hero/_data/generated/brokers.json'));
const pfData = JSON.parse(fs.readFileSync('app/preview-hero/_data/generated/prop-firms.json'));

const localFiles = new Set(fs.readdirSync('public/logos').map(f => f.toLowerCase()));

let bMatched = 0, bUnmatched = [];
for (const b of bData.brokers) {
  const slug = b.slug.toLowerCase();
  const direct = slug + '.png';
  const noDash = slug.replace(/-/g, '') + '.png';
  const svg = slug + '.svg';
  if (localFiles.has(direct) || localFiles.has(noDash) || localFiles.has(svg)) {
    bMatched++;
  } else {
    bUnmatched.push({ slug: b.slug, name: b.name, logo: b.logo });
  }
}

console.log('Brokers matched locally:', bMatched, '/', bData.brokers.length);
console.log('Brokers unmatched count:', bUnmatched.length);
if (bUnmatched.length > 0) {
  console.log('First 10 unmatched brokers:', bUnmatched.slice(0, 10));
}

let pfMatched = 0, pfUnmatched = [];
for (const p of pfData.propFirms) {
  const slug = p.slug.toLowerCase();
  const direct = slug + '.png';
  const noDash = slug.replace(/-/g, '') + '.png';
  const svg = slug + '.svg';
  if (localFiles.has(direct) || localFiles.has(noDash) || localFiles.has(svg)) {
    pfMatched++;
  } else {
    pfUnmatched.push({ slug: p.slug, name: p.name, logo: p.logo });
  }
}
console.log('Prop firms matched locally:', pfMatched, '/', pfData.propFirms.length);
console.log('Prop firms unmatched count:', pfUnmatched.length);
if (pfUnmatched.length > 0) {
  console.log('First 10 unmatched prop firms:', pfUnmatched.slice(0, 10));
}
