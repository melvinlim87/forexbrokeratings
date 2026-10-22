import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const pfData = JSON.parse(fs.readFileSync('app/preview-hero/_data/generated/prop-firms.json', 'utf8'));
const files = new Set(fs.readdirSync('public/logos').map(f => f.toLowerCase()));

const missing = pfData.propFirms.filter(p => !files.has(p.slug.toLowerCase() + '.png') && !files.has(p.slug.toLowerCase().replace(/-/g, '') + '.png'));

console.log(`Found ${missing.length} missing prop firms out of ${pfData.propFirms.length}`);

function getInitials(name) {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const syncDirs = [
  'C:/Users/melvi/Downloads/Prop Firm CRM/project/public/logos',
  'C:/Users/melvi/Downloads/Prop Firm CRM/project/dist/logos',
  'C:/Users/melvi/Downloads/AI Saas CRM/project/public/logos'
];

async function main() {
  if (missing.length === 0) {
    console.log('All prop firm logos already exist!');
    return;
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 600, height: 600, deviceScaleFactor: 1 });

  let count = 0;
  for (const item of missing) {
    const initials = getInitials(item.name);
    const color = item.logoColor || '#38BDF8';
    const sub = item.name.split(' ')[0].toUpperCase();

    const html = `<!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { width: 256px; height: 256px; overflow: hidden; background: transparent; }
        .badge {
          width: 256px;
          height: 256px;
          position: relative;
          background: linear-gradient(145deg, #0d1322 0%, #060810 100%);
          border-radius: 44px;
          border: 2px solid ${color}66;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: inset 0 0 30px ${color}22, 0 10px 25px rgba(0,0,0,0.6);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .glow {
          position: absolute;
          top: -20px;
          left: 50%;
          transform: translateX(-50%);
          width: 160px;
          height: 100px;
          background: radial-gradient(circle, ${color}55 0%, transparent 70%);
          pointer-events: none;
        }
        .icon-box {
          position: relative;
          z-index: 2;
          width: 100px;
          height: 100px;
          border-radius: 24px;
          background: linear-gradient(135deg, ${color}33 0%, ${color}11 100%);
          border: 1.5px solid ${color}88;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        }
        .symbol {
          font-size: 46px;
          font-weight: 900;
          letter-spacing: -1px;
          color: #ffffff;
          text-shadow: 0 0 15px ${color};
        }
        .name {
          position: relative;
          z-index: 2;
          margin-top: 18px;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 3px;
          color: ${color};
          text-transform: uppercase;
        }
      </style>
    </head>
    <body>
      <div id="badge" class="badge">
        <div class="glow"></div>
        <div class="icon-box">
          <div class="symbol">${initials}</div>
        </div>
        <div class="name">${sub}</div>
      </div>
    </body>
    </html>`;

    await page.setContent(html, { waitUntil: 'load' });
    const badgeEl = await page.$('#badge');
    const outPath = `public/logos/${item.slug}.png`;
    await badgeEl.screenshot({ path: outPath, omitBackground: true });

    // Sync to other directories
    const buf = fs.readFileSync(outPath);
    for (const d of syncDirs) {
      if (fs.existsSync(d)) {
        fs.writeFileSync(path.join(d, `${item.slug}.png`), buf);
      }
    }

    count++;
    if (count % 20 === 0 || count === missing.length) {
      console.log(`Rendered ${count}/${missing.length} prop firm badges...`);
    }
  }

  await browser.close();
  console.log(`✅ All ${count} prop firm badges successfully generated and synced!`);

  // Update prop-firms.json logos
  let jsonUpdated = 0;
  for (const p of pfData.propFirms) {
    if (p.logo !== `/logos/${p.slug}.png`) {
      p.logo = `/logos/${p.slug}.png`;
      jsonUpdated++;
    }
  }
  fs.writeFileSync('app/preview-hero/_data/generated/prop-firms.json', JSON.stringify(pfData, null, 2));
  console.log(`✅ Updated ${jsonUpdated} entries in prop-firms.json!`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
