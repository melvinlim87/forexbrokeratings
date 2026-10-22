import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  console.log('🚀 Running Comprehensive Chrome Visual & Functionality Audit...');
  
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

  // 1. Audit Promoted Choice Tab
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Promoted Choice')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_promoted_brokers_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_promoted_brokers_grid.png');

  // 2. Audit Top Prop Firms Tab
  const tabButtons = await page.$$('button');
  for (const b of tabButtons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Top Prop Firms')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_prop_firms_zoomed_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_prop_firms_zoomed_grid.png');

  // Capture close-up of top prop firm cards (FTMO, Topstep, FundingPips)
  const propCards = await page.$$('div.group.relative.rounded-2xl');
  if (propCards.length > 0) {
    const logoEl = await propCards[0].$('div[title*="Logo"]');
    if (logoEl) {
      await logoEl.screenshot({
        path: path.join(ARTIFACTS_DIR, 'crm_propfirm_logo_closeup.png')
      });
      console.log('Saved crm_propfirm_logo_closeup.png');
    }
  }

  // 3. Audit All Verified Brokers Tab
  const brokerButtons = await page.$$('button');
  for (const b of brokerButtons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && (text.includes('All Verified Brokers') || text.includes('All Brokers') || text.includes('Forex Brokers'))) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1200));

  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_all_brokers_zoomed_grid.png'),
    fullPage: false
  });
  console.log('Saved crm_all_brokers_zoomed_grid.png');

  // 4. Test Search Functionality (search for 'Saxo' or 'FTMO' or 'BAB')
  const searchInput = await page.$('input[placeholder*="Search"]');
  if (searchInput) {
    await searchInput.type('Saxo');
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'crm_search_saxo_result.png'),
      fullPage: false
    });
    console.log('Saved crm_search_saxo_result.png');

    // Clear search
    await searchInput.click({ clickCount: 3 });
    await searchInput.press('Backspace');
    await new Promise(r => setTimeout(r, 400));
  }

  // 5. Typography Audit (< 13px check)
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

  console.log('\n=== AUDIT RESULTS ===');
  console.log(`Typography Audit (<13px): ${invalidNodes.length} issues.`);
  if (invalidNodes.length > 0) {
    console.log('Issues sample:', invalidNodes.slice(0, 5));
  }
  console.log(`Console Errors Audit: ${consoleErrors.length} errors.`);
  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors);
  }

  await browser.close();
  console.log('✅ Chrome Visual & Functional Audit Completed Successfully!');
}

main().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
