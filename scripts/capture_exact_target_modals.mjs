import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const BASE_URL = 'http://localhost:5173';

function setReactInputValue(page, selector, value) {
  return page.evaluate((sel, val) => {
    const input = document.querySelector(sel);
    if (!input) return false;
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    nativeInputValueSetter.call(input, val);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }, selector, value);
}

async function captureModals() {
  console.log('🚀 Capturing Exact Targeted Modals in Chrome...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();

  try {
    await page.goto(`${BASE_URL}/partners`, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise(r => setTimeout(r, 1500));

    const targets = [
      { name: 'Bespoke Funding Program', search: 'Bespoke', filename: 'crm_bespoke_funding_exact_modal.png' },
      { name: 'Tradeify', search: 'Tradeify', filename: 'crm_tradeify_exact_modal.png' },
      { name: 'Capital.com', search: 'Capital.com', filename: 'crm_capital_com_exact_modal.png' },
      { name: 'Forex.com', search: 'Forex.com', filename: 'crm_forex_com_exact_modal.png' }
    ];

    for (const t of targets) {
      console.log(`\nTesting search for: ${t.name}`);
      await setReactInputValue(page, 'input[placeholder*="Search"]', t.search);
      await new Promise(r => setTimeout(r, 1000));

      const cardInfo = await page.evaluate(() => {
        const card = document.querySelector('.grid > div');
        if (!card) return null;
        const title = card.querySelector('h3')?.textContent?.trim();
        const img = card.querySelector('img');
        return {
          title,
          src: img?.src,
          naturalWidth: img?.naturalWidth,
          naturalHeight: img?.naturalHeight,
          renderedWidth: img?.getBoundingClientRect().width,
          renderedHeight: img?.getBoundingClientRect().height
        };
      });
      console.log(`Found card:`, cardInfo);

      // Click button inside first card to open modal
      await page.evaluate(() => {
        const btn = document.querySelector('.grid > div button');
        if (btn) btn.click();
      });
      await new Promise(r => setTimeout(r, 1000));

      const modalInfo = await page.evaluate(() => {
        const modal = document.querySelector('.fixed.inset-0');
        if (!modal) return null;
        const title = modal.querySelector('h2')?.textContent?.trim();
        const img = modal.querySelector('.flex.items-center.gap-4 img');
        return {
          title,
          src: img?.src,
          naturalWidth: img?.naturalWidth,
          naturalHeight: img?.naturalHeight,
          renderedWidth: img?.getBoundingClientRect().width,
          renderedHeight: img?.getBoundingClientRect().height
        };
      });
      console.log(`Modal header logo:`, modalInfo);

      const shotPath = path.join(ARTIFACT_DIR, t.filename);
      await page.screenshot({ path: shotPath, fullPage: false });
      console.log(`Saved screenshot to: ${shotPath}`);

      // Close modal
      await page.keyboard.press('Escape');
      await new Promise(r => setTimeout(r, 600));
    }

    await browser.close();
    console.log('✅ All targeted modals successfully verified and captured!');
  } catch (err) {
    console.error('Error capturing modals:', err);
    await browser.close();
    process.exit(1);
  }
}

captureModals();
