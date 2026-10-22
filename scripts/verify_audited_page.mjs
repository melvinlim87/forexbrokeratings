import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  console.log('Launching Google Chrome for visual verification of audited broker data...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1400,900']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  // Test local preview / static page or Netlify page
  const testUrl = 'https://forexbrokeratings.netlify.app/preview-hero/brokers/admiral-markets/';
  console.log('Navigating to:', testUrl);

  const response = await page.goto(testUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  console.log('Page response status:', response.status());

  await new Promise(r => setTimeout(r, 2000));

  // Screenshot 1: Overview
  const ss1 = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/audited_admiral_markets_verified.png';
  await page.screenshot({ path: ss1, fullPage: false });
  console.log('Screenshot captured:', ss1);

  // Check text content on page
  const pageText = await page.evaluate(() => document.body.innerText);
  const mentionsAdmirals = pageText.includes('Admirals') || pageText.includes('Admiral Markets');
  const mentionsLicenses = pageText.includes('FCA') || pageText.includes('CySEC') || pageText.includes('ASIC');
  console.log('Mentions Admirals/Admiral Markets:', mentionsAdmirals);
  console.log('Mentions Regulators (FCA/CySEC/ASIC):', mentionsLicenses);

  // Check console errors
  console.log('Total console errors:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  } else {
    console.log('PASS: 0 Console Errors!');
  }

  await browser.close();
  console.log('Chrome audit verification complete!');
})();
