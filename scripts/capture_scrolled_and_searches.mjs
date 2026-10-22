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

  // 1. Click Brokers (510) and scroll down
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.trim() === 'Brokers (510)') {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  // Scroll down 700px to see regular brokers
  await page.evaluate(() => window.scrollBy(0, 650));
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_scrolled_brokers_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_scrolled_brokers_grid.png');

  // 2. Search for Saxo Bank
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    const input = document.querySelector('input[placeholder*="Search"]');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await new Promise(r => setTimeout(r, 300));
  await page.type('input[placeholder*="Search"]', 'Saxo');
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_exact_saxo_card.png'),
    fullPage: false
  });
  console.log('Saved crm_exact_saxo_card.png');

  // 3. Switch to Top Prop Firms and search FTMO
  for (const b of await page.$$('button')) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Top Prop Firms')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const input = document.querySelector('input[placeholder*="Search"]');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await new Promise(r => setTimeout(r, 300));
  await page.type('input[placeholder*="Search"]', 'FTMO');
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_exact_ftmo_card.png'),
    fullPage: false
  });
  console.log('Saved crm_exact_ftmo_card.png');

  // 4. Search Topstep
  await page.evaluate(() => {
    const input = document.querySelector('input[placeholder*="Search"]');
    if (input) {
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  await new Promise(r => setTimeout(r, 300));
  await page.type('input[placeholder*="Search"]', 'Topstep');
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_exact_topstep_card.png'),
    fullPage: false
  });
  console.log('Saved crm_exact_topstep_card.png');

  await browser.close();
  console.log('Verification completed!');
}

main().catch(console.error);
