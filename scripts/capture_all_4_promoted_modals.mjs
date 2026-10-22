import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function captureAllModals() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const targets = [
    { name: 'BAB Markets', file: 'crm_promoted_babmarkets_modal.png' },
    { name: 'RS Finance', file: 'crm_promoted_rs_finance_modal.png' },
    { name: 'RichSmart', file: 'crm_promoted_richsmart_modal.png' },
    { name: 'Axel Private Markets', file: 'crm_promoted_axel_pm_modal.png' },
  ];

  for (const target of targets) {
    const page = await browser.newPage();
    console.log(`Opening modal for ${target.name}...`);
    await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2', timeout: 30000 });

    // Type search
    const searchInput = await page.$('input[placeholder*="Search"]');
    if (searchInput) {
      await searchInput.type(target.name);
      await new Promise(r => setTimeout(r, 800));
    }

    // Click "Full Audit Details"
    const buttons = await page.$$('button');
    for (const b of buttons) {
      const text = await page.evaluate(el => el.textContent, b);
      if (text && text.includes('Full Audit Details')) {
        await b.click();
        break;
      }
    }

    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, target.file),
      fullPage: false
    });
    console.log(`Successfully saved ${target.file}`);
    await page.close();
  }

  await browser.close();
  console.log('All 4 modals captured!');
}

captureAllModals();
