import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2', timeout: 30000 });

  // 1. Click 'Brokers (510)' tab
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.trim() === 'Brokers (510)') {
      await b.click();
      console.log('Clicked Brokers (510)');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_brokers_tab_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_brokers_tab_grid.png');

  // Search for Saxo inside Brokers
  const searchInput = await page.$('input[placeholder*="Search"]');
  if (searchInput) {
    await searchInput.type('Saxo');
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'crm_search_saxo_in_brokers.png'),
      fullPage: false
    });
    console.log('Saved crm_search_saxo_in_brokers.png');

    // Search for IG
    await searchInput.click({ clickCount: 3 });
    await searchInput.press('Backspace');
    await searchInput.type('IG Group');
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'crm_search_ig_in_brokers.png'),
      fullPage: false
    });
    console.log('Saved crm_search_ig_in_brokers.png');
  }

  // 2. Click 'Top Prop Firms (31)' and search FTMO
  for (const b of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Top Prop Firms')) {
      await b.click();
      console.log('Clicked Top Prop Firms');
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));

  if (searchInput) {
    await searchInput.click({ clickCount: 3 });
    await searchInput.press('Backspace');
    await searchInput.type('FTMO');
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'crm_search_ftmo_propfirm.png'),
      fullPage: false
    });
    console.log('Saved crm_search_ftmo_propfirm.png');

    // Topstep
    await searchInput.click({ clickCount: 3 });
    await searchInput.press('Backspace');
    await searchInput.type('Topstep');
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'crm_search_topstep_propfirm.png'),
      fullPage: false
    });
    console.log('Saved crm_search_topstep_propfirm.png');
  }

  await browser.close();
  console.log('All verification screenshots captured!');
}

main().catch(console.error);
