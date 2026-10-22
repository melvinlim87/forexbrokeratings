import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  console.log('🚀 Running Chrome Visual Audit for Zoomed Logos in CRM...');
  
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();
  const consoleErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.error('Console Error:', msg.text());
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(err.toString());
    console.error('Page Error:', err.toString());
  });

  console.log('Navigating to http://localhost:5173/partners ...');
  await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2', timeout: 30000 });

  // 1. Click Promoted Choice Tab
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Promoted Choice')) {
      await b.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 1200));

  // Capture Promoted grid
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_promoted_brokers_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_promoted_brokers_grid.png');

  // Capture BAB Markets card close-up
  const firstCard = await page.$('div.group.relative.rounded-2xl');
  if (firstCard) {
    // Find the logo element inside the card
    const logoEl = await firstCard.$('div[title*="Logo"]');
    if (logoEl) {
      await logoEl.screenshot({
        path: path.join(ARTIFACTS_DIR, 'crm_babmarkets_logo_closeup.png')
      });
      console.log('Saved crm_babmarkets_logo_closeup.png');
    }
  }

  // Open modal for BAB Markets
  const detailBtns = await page.$$('button');
  for (const b of detailBtns) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Full Audit Details')) {
      await b.click();
      break;
    }
  }

  await new Promise(r => setTimeout(r, 1200));
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_promoted_babmarkets_modal.png'),
    fullPage: false
  });
  console.log('Saved crm_promoted_babmarkets_modal.png');

  // Also close modal and check Prop Firms tab
  const closeBtn = await page.$('button.p-2.rounded-lg.bg-gray-800');
  if (closeBtn) await closeBtn.click();
  await new Promise(r => setTimeout(r, 600));

  const tabButtons = await page.$$('button');
  for (const b of tabButtons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Top Prop Firms')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_prop_firms_zoomed_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_prop_firms_zoomed_grid.png');

  // Font Audit
  const invalidNodes = await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    let node;
    const issues = [];
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const text = node.textContent?.trim();
      if (!text || text.length < 2) continue;
      const style = window.getComputedStyle(parent);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      const fontSize = parseFloat(style.fontSize);
      if (fontSize < 12.8) {
        issues.push({ text: text.substring(0, 25), fontSize, tag: parent.tagName });
      }
    }
    return issues;
  });

  console.log(`Typography Audit (<13px): ${invalidNodes.length} issues.`);
  console.log(`Console Errors Audit: ${consoleErrors.length} errors.`);

  await browser.close();
  console.log('✅ Chrome Visual Audit Completed Successfully!');
}

main().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
