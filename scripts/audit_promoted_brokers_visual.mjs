import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  console.log('🚀 Running Chrome Visual Audit for All 4 Promoted Brokers in CRM...');
  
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

  // 1. Click Promoted Tab
  console.log('Selecting Promoted tab...');
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Promoted Choice')) {
      await b.click();
      console.log('Clicked Promoted Choice tab!');
      break;
    }
  }

  await new Promise(r => setTimeout(r, 1200));

  // Capture directory grid showing the 4 promoted cards
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_promoted_brokers_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_promoted_brokers_grid.png');

  // Audit each of the 4 promoted brokers modal
  const targets = [
    { name: 'BAB Markets', file: 'crm_promoted_babmarkets_modal.png' },
    { name: 'RS Finance', file: 'crm_promoted_rs_finance_modal.png' },
    { name: 'RichSmart', file: 'crm_promoted_richsmart_modal.png' },
    { name: 'Axel Private Markets', file: 'crm_promoted_axel_pm_modal.png' },
  ];

  for (const target of targets) {
    console.log(`\nAuditing modal for ${target.name}...`);
    
    // Type in search box to isolate the card
    const searchInput = await page.$('input[placeholder*="Search"]');
    if (searchInput) {
      await searchInput.click({ clickCount: 3 });
      await searchInput.press('Backspace');
      await searchInput.type(target.name);
      await new Promise(r => setTimeout(r, 800));
    }

    // Find and click "Full Audit Details"
    const allButtons = await page.$$('button');
    let clicked = false;
    for (const b of allButtons) {
      const text = await page.evaluate(el => el.textContent, b);
      if (text && text.includes('Full Audit Details')) {
        await b.click();
        clicked = true;
        break;
      }
    }

    if (clicked) {
      await new Promise(r => setTimeout(r, 1200));
      
      // Capture modal screenshot
      await page.screenshot({
        path: path.join(ARTIFACTS_DIR, target.file),
        fullPage: false
      });
      console.log(`Saved ${target.file}`);

      // Close modal by clicking X close button
      const closeButtons = await page.$$('button');
      for (const cb of closeButtons) {
        const isClose = await page.evaluate(el => {
          return el.querySelector('svg') && (el.className.includes('p-2') || el.innerText === '' || el.className.includes('bg-gray-800'));
        }, cb);
        if (isClose) {
          await cb.click();
          break;
        }
      }
      await new Promise(r => setTimeout(r, 800));
    } else {
      console.warn(`Could not open modal for ${target.name}`);
    }
  }

  // Check fonts < 13px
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

  console.log(`\nTypography Audit (<13px): ${invalidNodes.length} issues found.`, invalidNodes.slice(0, 3));
  console.log(`Console Errors Audit: ${consoleErrors.length} errors.`, consoleErrors);

  await browser.close();
  console.log('✅ Chrome Visual Audit complete!');
}

main().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
