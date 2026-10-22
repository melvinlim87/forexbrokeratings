import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function audit() {
  console.log('--- Launching Chrome for visual audit ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 960 },
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  const networkErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('response', res => {
    if (res.status() >= 400 && !res.url().includes('favicon.ico')) {
      networkErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto('http://localhost:3002/preview-hero', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Open picker and select eToro specifically
  const trigger = await page.$('#calculator button[aria-haspopup="listbox"]');
  if (trigger) {
    await trigger.click();
    await new Promise(r => setTimeout(r, 400));
    const searchInput = await page.$('#calculator input[placeholder*="Search"]');
    if (searchInput) {
      await searchInput.type('eToro');
      await new Promise(r => setTimeout(r, 400));
    }
    // Screenshot filtered dropdown showing eToro
    await page.screenshot({ path: `${ARTIFACT_DIR}/v3_dropdown_etoro_search.png` });
    console.log('1. Saved v3_dropdown_etoro_search.png');

    // Click eToro in list
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('#calculator button'));
      const etoro = items.find(b => b.textContent.includes('eToro'));
      if (etoro) etoro.click();
    });
    await new Promise(r => setTimeout(r, 500));
  }
  await page.screenshot({ path: `${ARTIFACT_DIR}/v3_calc_etoro_selected.png` });
  console.log('2. Saved v3_calc_etoro_selected.png');

  // 2. Open picker and select ActivTrades specifically
  const trigger2 = await page.$('#calculator button[aria-haspopup="listbox"]');
  if (trigger2) {
    await trigger2.click();
    await new Promise(r => setTimeout(r, 400));
    const searchInput2 = await page.$('#calculator input[placeholder*="Search"]');
    if (searchInput2) {
      await searchInput2.type('ActivTrades');
      await new Promise(r => setTimeout(r, 400));
    }
    // Screenshot filtered dropdown showing ActivTrades
    await page.screenshot({ path: `${ARTIFACT_DIR}/v3_dropdown_activtrades_search.png` });
    console.log('3. Saved v3_dropdown_activtrades_search.png');

    // Click ActivTrades in list
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('#calculator button'));
      const activ = items.find(b => b.textContent.includes('ActivTrades'));
      if (activ) activ.click();
    });
    await new Promise(r => setTimeout(r, 500));
  }
  await page.screenshot({ path: `${ARTIFACT_DIR}/v3_calc_activtrades_selected.png` });
  console.log('4. Saved v3_calc_activtrades_selected.png');

  // 3. Switch to Prop Firm mode
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#calculator button'));
    const propBtn = btns.find(b => b.textContent.trim() === 'Prop Firm');
    if (propBtn) propBtn.click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Open prop firm picker
  const trigger3 = await page.$('#calculator button[aria-haspopup="listbox"]');
  if (trigger3) {
    await trigger3.click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: `${ARTIFACT_DIR}/v3_dropdown_propfirms_open.png` });
    console.log('5. Saved v3_dropdown_propfirms_open.png');

    // Select FTMO or Funding Pips or SurgeTrader
    await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('#calculator button'));
      const ftmo = items.find(b => b.textContent.includes('FTMO') || b.textContent.includes('SurgeTrader'));
      if (ftmo) ftmo.click();
    });
    await new Promise(r => setTimeout(r, 500));
  }
  await page.screenshot({ path: `${ARTIFACT_DIR}/v3_calc_propfirm_selected.png` });
  console.log('6. Saved v3_calc_propfirm_selected.png');

  // 4. Scroll to Top Rebate Rates carousel
  await page.evaluate(() => {
    const el = document.querySelector('section:has(h2)');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollBy(0, 1100);
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: `${ARTIFACT_DIR}/v3_rebate_rates_carousel.png` });
  console.log('7. Saved v3_rebate_rates_carousel.png');

  // 5. Scroll to Top Prop Firms carousel
  await page.evaluate(() => {
    window.scrollBy(0, 620);
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: `${ARTIFACT_DIR}/v3_prop_firms_carousel.png` });
  console.log('8. Saved v3_prop_firms_carousel.png');

  // 6. Check font sizes
  const fontAudit = await page.evaluate(() => {
    const smalls = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      const text = node.textContent?.trim();
      if (!text || text.length < 2) continue;
      const style = window.getComputedStyle(parent);
      const fs = parseFloat(style.fontSize);
      if (fs < 12.9) {
        smalls.push({ text: text.slice(0, 30), fs, tag: parent.tagName });
      }
    }
    return smalls;
  });

  console.log('\n--- Font Size Audit (<13px) ---');
  console.log('Total violations found:', fontAudit.length);

  console.log('\n--- Console Errors ---');
  console.log('Total console errors:', consoleErrors.length);
  if (consoleErrors.length > 0) console.log(consoleErrors);

  console.log('\n--- Network Errors (4xx/5xx) ---');
  console.log('Total network errors:', networkErrors.length);
  if (networkErrors.length > 0) console.log(networkErrors);

  await browser.close();
}

audit().catch(console.error);
