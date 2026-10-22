import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  console.log('🚀 Starting Individual Modal Captures for Promoted Brokers...');
  
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2', timeout: 30000 });

  // Click Promoted tab
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Promoted Choice')) {
      await b.click();
      console.log('Switched to Promoted Choice tab');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  const targets = [
    { name: 'BAB Markets', file: 'crm_promoted_babmarkets_modal.png' },
    { name: 'RS Finance', file: 'crm_promoted_rs_finance_modal.png' },
    { name: 'RichSmart', file: 'crm_promoted_richsmart_modal.png' },
    { name: 'Axel Private Markets', file: 'crm_promoted_axel_pm_modal.png' }
  ];

  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    console.log(`Opening modal for #${i + 1}: ${target.name}...`);

    // Find card with target.name
    const opened = await page.evaluate((targetName) => {
      const cards = Array.from(document.querySelectorAll('.group.relative.bg-\\[\\#0c0f1e\\]'));
      for (const card of cards) {
        const title = card.querySelector('h3');
        if (title && title.textContent.includes(targetName)) {
          const detailBtn = Array.from(card.querySelectorAll('button')).find(b => b.textContent.includes('Full Audit Details'));
          if (detailBtn) {
            detailBtn.click();
            return true;
          }
        }
      }
      return false;
    }, target.name);

    if (opened) {
      await new Promise(r => setTimeout(r, 1200));
      await page.screenshot({
        path: path.join(ARTIFACTS_DIR, target.file),
        fullPage: false
      });
      console.log(`✅ Saved ${target.file}`);

      // Click Close button '✕'
      await page.evaluate(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const close = btns.find(b => b.textContent.trim() === '✕');
        if (close) close.click();
      });
      await new Promise(r => setTimeout(r, 800));
    } else {
      console.warn(`❌ Card not found for ${target.name}`);
    }
  }

  await browser.close();
  console.log('🎉 Finished capturing all 4 promoted broker modals!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
