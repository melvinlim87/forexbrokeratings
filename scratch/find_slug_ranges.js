const fs = require('fs');

const content = fs.readFileSync('lib/brokers.ts', 'utf8');
const lines = content.split('\n');

const slugs = [
  'revolut', 'robinhood', 'webull', 'etrade', 'fidelity', 'ally-invest', 'merrill-edge', 'zerodha',
  'bybit', 'cryptoaltum', 'cryptoifx', 'wbf-exchange', 'bitdelta', 'boforex',
  'binolla', 'quotex', 'olymp-trade', 'spectre', 'turbobxt',
  'city-credit-capital', 'bric-trade', 'brightwin', 'blackridge', 'algo-affiliates',
  'tastytrade'
];

const results = [];

for (const slug of slugs) {
  const pattern = new RegExp(`slug:\\s*["']${slug}["']`, 'i');
  for (let i = 0; i < lines.length; i++) {
    if (pattern.test(lines[i])) {
      // Find start of object (look up for '{')
      let startLine = i;
      while (startLine >= 0 && !lines[startLine].includes('{')) {
        startLine--;
      }
      
      // Find end of object (look down for '},')
      let endLine = i;
      let openBraces = 0;
      let foundStart = false;
      
      // Re-scan from startLine to properly count braces
      for (let j = startLine; j < lines.length; j++) {
        const line = lines[j];
        if (line.includes('{')) {
          openBraces += (line.match(/\{/g) || []).length;
          foundStart = true;
        }
        if (line.includes('}')) {
          openBraces -= (line.match(/\}/g) || []).length;
        }
        
        if (foundStart && openBraces === 0) {
          endLine = j;
          break;
        }
      }
      
      results.push({ slug, startLine: startLine + 1, endLine: endLine + 1 });
    }
  }
}

console.log(JSON.stringify(results, null, 2));
