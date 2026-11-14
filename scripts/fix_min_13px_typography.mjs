import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIRS = ['app', 'components'];

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '_data') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx|ts|jsx|js|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

let updatedCount = 0;

for (const d of DIRS) {
  for (const file of walk(path.join(ROOT, d))) {
    const orig = fs.readFileSync(file, 'utf8');
    let next = orig;

    // 1. Replace Tailwind text-xs and arbitrary sub-13px font classes with text-[13px]
    next = next.replace(/\btext-xs\b/g, 'text-[13px]');
    next = next.replace(/\btext-\[(?:8|9|10|11|12)(?:\.\d+)?px\]/g, 'text-[13px]');
    next = next.replace(/\btext-\[0\.(?:5|55|6|625|65|68|7|72|75|78|8)rem\]/g, 'text-[13px]');

    // 2. Replace inline style fontSize: 9..12 or '9px'..'12.5px'
    next = next.replace(/fontSize:\s*(?:8|9|10|11|12)(?:\.\d+)?\b/g, 'fontSize: 13');
    next = next.replace(/fontSize:\s*['"](?:8|9|10|11|12)(?:\.\d+)?px['"]/g, "fontSize: '13px'");
    next = next.replace(/fontSize=["'](?:6|7|8|9|10|11|12)(?:\.\d+)?["']/g, 'fontSize="13"');

    // 3. CSS font-size: 9px..12.9px -> 13px, and 0.65rem..0.79rem -> 0.8125rem (13px)
    if (file.endsWith('.css')) {
      next = next.replace(/font-size:\s*(?:8|9|10|11|12)(?:\.\d+)?px/g, 'font-size: 13px');
      next = next.replace(/font-size:\s*0\.(?:6|65|68|7|72|75|78)rem/g, 'font-size: 0.8125rem');
    }

    if (next !== orig) {
      fs.writeFileSync(file, next, 'utf8');
      updatedCount++;
    }
  }
}

console.log(`Updated ${updatedCount} UI/CSS files to enforce >= 13px minimum font size.`);

