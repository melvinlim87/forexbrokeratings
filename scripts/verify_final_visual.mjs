import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 960 },
  });

  const page = await browser.newPage();
  const logs = [];
  page.on('console', msg => logs.push(`[${msg.type()}] ${msg.text()}`));

  await page.goto('http://localhost:3002/preview-hero', { waitUntil: 'networkidle2' });
  await page.waitForSelector('#calculator', { timeout: 10000 });
  await new Promise(r => setTimeout(r, 1200));

  // 1. Capture eToro
  const trigger = await page.waitForSelector('#calculator button[aria-haspopup="listbox"]');
  await trigger.click();
  await page.waitForSelector('#calculator input[placeholder*="Search"]');
  const searchInput = await page.$('#calculator input[placeholder*="Search"]');
  await searchInput.type('eToro');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const opts = Array.from(document.querySelectorAll('#calculator [role="option"]'));
    const etoro = opts.find(o => o.textContent.toLowerCase().includes('etoro'));
    if (etoro) etoro.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${ARTIFACT_DIR}/final_audit_etoro.png` });
  console.log('1. Saved final_audit_etoro.png');

  // 2. Capture ActivTrades
  const trigger2 = await page.waitForSelector('#calculator button[aria-haspopup="listbox"]');
  await trigger2.click();
  await page.waitForSelector('#calculator input[placeholder*="Search"]');
  const searchInput2 = await page.$('#calculator input[placeholder*="Search"]');
  await searchInput2.type('ActivTrades');
  await new Promise(r => setTimeout(r, 600));

  await page.evaluate(() => {
    const opts = Array.from(document.querySelectorAll('#calculator [role="option"]'));
    const activ = opts.find(o => o.textContent.toLowerCase().includes('activtrades'));
    if (activ) activ.click();
  });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: `${ARTIFACT_DIR}/final_audit_activtrades.png` });
  console.log('2. Saved final_audit_activtrades.png');

  // 3. Switch to Prop Firm
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#calculator button'));
    const propBtn = btns.find(b => b.textContent.trim() === 'Prop Firm');
    if (propBtn) propBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${ARTIFACT_DIR}/final_audit_propfirm.png` });
  console.log('3. Saved final_audit_propfirm.png');

  // 4. Scroll to Top Rebate Rates carousel
  await page.evaluate(() => {
    const el = document.querySelector('section:has(h2)');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollBy(0, 1050);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${ARTIFACT_DIR}/final_audit_rebate_rates.png` });
  console.log('4. Saved final_audit_rebate_rates.png');

  // 5. Scroll to Top Prop Firms carousel
  await page.evaluate(() => {
    window.scrollBy(0, 650);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${ARTIFACT_DIR}/final_audit_prop_firms.png` });
  console.log('5. Saved final_audit_prop_firms.png');

  // 6. Font audit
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

  console.log('\n--- Font Audit (<13px) ---');
  console.log('Violations:', fontAudit.length);

  const errors = logs.filter(l => l.startsWith('[error]'));
  console.log('\n--- Console Errors ---');
  console.log('Errors count:', errors.length);
  if (errors.length > 0) console.log(errors);

  await browser.close();
}

run().catch(console.error);
