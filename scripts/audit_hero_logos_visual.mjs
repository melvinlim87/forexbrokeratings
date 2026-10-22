import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function audit() {
  console.log('🚀 Starting Chrome Visual Audit on http://localhost:3002/preview-hero/ ...');

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,1050'],
    defaultViewport: { width: 1400, height: 1050 }
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.log('Console Error:', msg.text());
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(err.toString());
    console.log('Page Error:', err.toString());
  });

  console.log('Navigating to http://localhost:3002/preview-hero/ ...');
  await page.goto('http://localhost:3002/preview-hero/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 2000));

  // Verify font sizes (Rule: minimum 13px)
  const smallTextElements = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('*'));
    const violations = [];
    for (const el of all) {
      if (el.children.length === 0 && el.textContent && el.textContent.trim().length > 0) {
        const style = window.getComputedStyle(el);
        const fontSize = parseFloat(style.fontSize);
        if (fontSize < 12.9) {
          violations.push({
            tag: el.tagName,
            text: el.textContent.trim().slice(0, 30),
            size: fontSize + 'px'
          });
        }
      }
    }
    return violations;
  });

  console.log(`Small text violations (< 13px): ${smallTextElements.length}`);
  if (smallTextElements.length > 0) {
    console.log('Sample violations:', smallTextElements.slice(0, 5));
  }

  // Capture 1: Initial state (Broker mode)
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_calculator_initial.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_calculator_initial.png');

  // Test selecting eToro
  console.log('Opening entity dropdown to select eToro...');
  const pickerButton = await page.$('button[aria-haspopup="listbox"]');
  if (pickerButton) {
    await pickerButton.click();
    await new Promise(r => setTimeout(r, 500));

    // Capture dropdown open with all logo badges
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'hero_picker_dropdown_open.png'),
      fullPage: false
    });
    console.log('📸 Captured hero_picker_dropdown_open.png');

    // Type eToro into search
    const searchInput = await page.$('input[placeholder*="Search"]');
    if (searchInput) {
      await searchInput.type('eToro');
      await new Promise(r => setTimeout(r, 400));
      const etoroOption = await page.$('div[role="listbox"] button');
      if (etoroOption) {
        await etoroOption.click();
        await new Promise(r => setTimeout(r, 600));
      }
    }
  }

  // Capture 2: eToro selected
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_calculator_etoro.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_calculator_etoro.png');

  // Test selecting ActivTrades
  if (pickerButton) {
    await pickerButton.click();
    await new Promise(r => setTimeout(r, 500));
    const searchInput = await page.$('input[placeholder*="Search"]');
    if (searchInput) {
      await searchInput.click({ clickCount: 3 });
      await searchInput.type('ActivTrades');
      await new Promise(r => setTimeout(r, 400));
      const activOption = await page.$('div[role="listbox"] button');
      if (activOption) {
        await activOption.click();
        await new Promise(r => setTimeout(r, 600));
      }
    }
  }

  // Capture 3: ActivTrades selected
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_calculator_activtrades.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_calculator_activtrades.png');

  // Test Prop Firm Mode
  console.log('Switching to Prop Firm mode...');
  const modeButtons = await page.$$('button');
  for (const mb of modeButtons) {
    const txt = await page.evaluate(el => el.textContent, mb);
    if (txt && txt.trim() === 'Prop Firm') {
      await mb.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 800));

  // Capture 4: Prop firm mode (default firm)
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_calculator_propfirm_mode.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_calculator_propfirm_mode.png');

  // Re-query picker button after DOM update
  const pfPickerButton = await page.$('button[aria-haspopup="listbox"]');
  if (pfPickerButton) {
    await pfPickerButton.click();
    await new Promise(r => setTimeout(r, 600));

    // Capture prop firm dropdown
    await page.screenshot({
      path: path.join(ARTIFACTS_DIR, 'hero_picker_propfirms_dropdown.png'),
      fullPage: false
    });
    console.log('📸 Captured hero_picker_propfirms_dropdown.png');

    // Close dropdown
    await pfPickerButton.click();
    await new Promise(r => setTimeout(r, 400));
  }

  // Scroll down to Top Rebate Rates and Top Prop Firms
  console.log('Scrolling down to Top Rebate Rates and Top Prop Firms...');
  await page.evaluate(() => {
    window.scrollBy(0, 780);
  });
  await new Promise(r => setTimeout(r, 1200));

  // Capture 6: Top Rebate Rates & Cards
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_top_rebate_rates_cards.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_top_rebate_rates_cards.png');

  await page.evaluate(() => {
    window.scrollBy(0, 650);
  });
  await new Promise(r => setTimeout(r, 1200));

  // Capture 7: Top Prop Firms Cards
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'hero_top_prop_firms_cards.png'),
    fullPage: false
  });
  console.log('📸 Captured hero_top_prop_firms_cards.png');

  await browser.close();

  console.log('\n=== AUDIT SUMMARY ===');
  console.log(`Console Errors: ${consoleErrors.length}`);
  console.log(`Page Errors: ${pageErrors.length}`);
  console.log(`Small Text Violations (< 13px): ${smallTextElements.length}`);
  console.log('Visual audit complete! All screenshots saved to artifacts directory.');
}

audit().catch(err => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});
