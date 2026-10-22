import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function testCalc() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    defaultViewport: { width: 1440, height: 960 },
  });

  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));

  await page.goto('http://localhost:3002/preview-hero', { waitUntil: 'networkidle2' });
  console.log('1. Page loaded, URL:', page.url());

  // Wait for calculator to mount (it's dynamic ssr:false)
  await page.waitForSelector('#calculator', { timeout: 5000 });
  console.log('2. #calculator mounted');

  // Wait for the picker button
  await page.waitForSelector('#calculator button[aria-haspopup="listbox"]', { timeout: 5000 });
  console.log('3. Picker button found');

  // Capture initial state (e.g. IG or first broker)
  await page.screenshot({ path: `${ARTIFACT_DIR}/step1_initial_hero.png` });
  console.log('Captured step1_initial_hero.png');

  // Click picker button to open dropdown
  const trigger = await page.$('#calculator button[aria-haspopup="listbox"]');
  await trigger.click();
  console.log('4. Clicked picker button');
  await page.waitForSelector('#calculator input[placeholder*="Search"]', { timeout: 3000 });

  // Type eToro
  const searchInput = await page.$('#calculator input[placeholder*="Search"]');
  await searchInput.type('eToro');
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: `${ARTIFACT_DIR}/step2_dropdown_etoro.png` });
  console.log('Captured step2_dropdown_etoro.png');

  // Click the eToro item in the listbox
  await page.evaluate(() => {
    const listbox = document.querySelector('#calculator [role="listbox"]');
    if (!listbox) return console.error('No listbox found');
    const options = Array.from(listbox.querySelectorAll('[role="option"]'));
    const target = options.find(o => o.textContent.toLowerCase().includes('etoro'));
    if (target) {
      console.log('Clicking option:', target.textContent);
      target.click();
    } else {
      console.error('eToro not found in options:', options.map(o => o.textContent));
    }
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: `${ARTIFACT_DIR}/step3_etoro_selected.png` });
  console.log('Captured step3_etoro_selected.png');

  // Now click picker again to select ActivTrades
  const trigger2 = await page.$('#calculator button[aria-haspopup="listbox"]');
  await trigger2.click();
  await page.waitForSelector('#calculator input[placeholder*="Search"]', { timeout: 3000 });

  const searchInput2 = await page.$('#calculator input[placeholder*="Search"]');
  await searchInput2.type('ActivTrades');
  await new Promise(r => setTimeout(r, 600));

  await page.screenshot({ path: `${ARTIFACT_DIR}/step4_dropdown_activtrades.png` });
  console.log('Captured step4_dropdown_activtrades.png');

  // Click ActivTrades item in listbox
  await page.evaluate(() => {
    const listbox = document.querySelector('#calculator [role="listbox"]');
    if (!listbox) return console.error('No listbox found');
    const options = Array.from(listbox.querySelectorAll('[role="option"]'));
    const target = options.find(o => o.textContent.toLowerCase().includes('activtrades'));
    if (target) {
      console.log('Clicking option:', target.textContent);
      target.click();
    } else {
      console.error('ActivTrades not found in options:', options.map(o => o.textContent));
    }
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: `${ARTIFACT_DIR}/step5_activtrades_selected.png` });
  console.log('Captured step5_activtrades_selected.png');

  // Now toggle to Prop Firm
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#calculator button'));
    const propBtn = btns.find(b => b.textContent.trim() === 'Prop Firm');
    if (propBtn) propBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));

  await page.screenshot({ path: `${ARTIFACT_DIR}/step6_propfirm_mode.png` });
  console.log('Captured step6_propfirm_mode.png');

  // Open prop firm picker
  const trigger3 = await page.$('#calculator button[aria-haspopup="listbox"]');
  await trigger3.click();
  await page.waitForSelector('#calculator input[placeholder*="Search"]', { timeout: 3000 });
  await page.screenshot({ path: `${ARTIFACT_DIR}/step7_propfirm_dropdown_open.png` });
  console.log('Captured step7_propfirm_dropdown_open.png');

  // Scroll down to Top Rebate Rates carousel
  await page.evaluate(() => {
    const el = document.querySelector('section:has(h2)');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    else window.scrollBy(0, 1050);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${ARTIFACT_DIR}/step8_rebate_rates_spacious.png` });
  console.log('Captured step8_rebate_rates_spacious.png');

  // Scroll down to Top Prop Firms carousel
  await page.evaluate(() => {
    window.scrollBy(0, 580);
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: `${ARTIFACT_DIR}/step9_prop_firms_spacious.png` });
  console.log('Captured step9_prop_firms_spacious.png');

  await browser.close();
  console.log('--- All tests completed cleanly ---');
}

testCalc().catch(console.error);
