const fs = require('fs');
const cp = require('child_process');
const path = require('path');

const pfData = JSON.parse(fs.readFileSync('app/preview-hero/_data/generated/prop-firms.json'));
const files = new Set(fs.readdirSync('public/logos').map(f => f.toLowerCase()));

const missing = pfData.propFirms.filter(p => !files.has(p.slug.toLowerCase() + '.png') && !files.has(p.slug.toLowerCase().replace(/-/g, '') + '.png'));

console.log('Generating badges for', missing.length, 'missing prop firms...');

function getInitials(name) {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// Generate HTML with all badges on a 256x256 grid
let badgeDivs = '';
for (let i = 0; i < missing.length; i++) {
  const item = missing[i];
  const initials = getInitials(item.name);
  const color = item.logoColor || '#38BDF8';
  
  badgeDivs += `
    <div id="badge-${item.slug}" class="badge" style="--c: ${color};">
      <div class="bg-layer"></div>
      <div class="ring"></div>
      <div class="symbol">${initials}</div>
      <div class="name-sub">${item.name.split(' ')[0].toUpperCase()}</div>
    </div>
  `;
}

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: transparent; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; display: flex; flex-wrap: wrap; }
  .badge {
    width: 256px;
    height: 256px;
    position: relative;
    overflow: hidden;
    background: #0b0f19;
    border-radius: 48px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-shadow: inset 0 0 0 2px rgba(255,255,255,0.12);
  }
  .bg-layer {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 25%, var(--c) 0%, transparent 70%);
    opacity: 0.35;
  }
  .ring {
    position: absolute;
    width: 170px;
    height: 170px;
    border-radius: 36px;
    border: 2px solid var(--c);
    opacity: 0.25;
    transform: rotate(45deg);
  }
  .symbol {
    position: relative;
    z-index: 2;
    font-size: 88px;
    font-weight: 900;
    letter-spacing: -2px;
    color: #ffffff;
    text-shadow: 0 4px 20px rgba(0,0,0,0.8), 0 0 30px var(--c);
    line-height: 1;
  }
  .name-sub {
    position: relative;
    z-index: 2;
    margin-top: 10px;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 3px;
    color: var(--c);
    text-shadow: 0 2px 10px rgba(0,0,0,0.9);
  }
</style>
</head>
<body>
  ${badgeDivs}
</body>
</html>`;

const tempHtml = path.resolve('scratch_badges.html');
fs.writeFileSync(tempHtml, html);

// Use Chrome with CDP or element screenshot via node script
console.log('HTML created. Writing renderer script...');
