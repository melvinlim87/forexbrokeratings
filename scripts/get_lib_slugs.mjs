import fs from 'fs';

const content = fs.readFileSync('lib/brokers.ts', 'utf8');
const slugs = [];
const regex = /slug:\s*["']([^"']+)["']/g;
let m;
while ((m = regex.exec(content)) !== null) {
  slugs.push(m[1]);
}
console.log('Total slugs in lib/brokers.ts:', slugs.length);
console.log('Slugs:', slugs);
