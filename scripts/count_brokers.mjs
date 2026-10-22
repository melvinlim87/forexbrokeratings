import fs from 'fs';

const content = fs.readFileSync('lib/brokers.ts', 'utf8');
const lines = content.split('\n');
const brokerNames = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const m = line.match(/^\s*name:\s*["']([^"']+)["']/);
  if (m) {
    brokerNames.push(m[1]);
  }
}
console.log('Total brokers in lib/brokers.ts:', brokerNames.length);
console.log('List of brokers in lib/brokers.ts:', brokerNames);
