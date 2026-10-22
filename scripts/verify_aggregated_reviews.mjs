import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  console.log('Launching Google Chrome for visual verification of Aggregated Reviews...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,960']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  page.on('response', res => {
    if (res.status() >= 400) {
      console.log('HTTP 400+ Detected:', res.status(), res.url());
    }
  });

  const targetUrl = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';
  console.log('Navigating to local 3002 URL:', targetUrl);

  const response = await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 30000 });
  console.log('Page response status:', response.status());

  await new Promise(r => setTimeout(r, 2000));

  // Verify Aggregated Reviews section exists near the top
  const reviewsSection = await page.$('#community-reviews');
  console.log('Aggregated Reviews Section (#community-reviews) found:', !!reviewsSection);

  // Screenshot 1: Overview and top reviews section
  const ss1 = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/aggregated_reviews_top.png';
  await page.screenshot({ path: ss1, fullPage: false });
  console.log('Screenshot 1 captured:', ss1);

  // Scroll directly into the aggregated reviews section
  if (reviewsSection) {
    await reviewsSection.scrollIntoView();
    await new Promise(r => setTimeout(r, 1000));
    const ss2 = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/aggregated_reviews_section.png';
    await page.screenshot({ path: ss2, fullPage: false });
    console.log('Screenshot 2 (Section Focus) captured:', ss2);

    await page.evaluate(() => {
      window.scrollBy(0, 500);
    });
    await new Promise(r => setTimeout(r, 600));
    const ss3 = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/aggregated_reviews_quotes.png';
    await page.screenshot({ path: ss3, fullPage: false });
    console.log('Screenshot 3 (Quotes & Watchouts) captured:', ss3);
  }

  // Evaluate text content & platform cards
  const textAudit = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return { found: false };

    const text = sec.innerText;
    return {
      found: true,
      hasTrustpilot: text.includes('Trustpilot'),
      hasFPA: text.includes('Forex Peace Army'),
      hasReddit: text.includes('Reddit'),
      hasFXEmpire: text.includes('FXEmpire'),
      hasCompositeScore: text.includes('Composite Trust Score'),
      hasSatisfactionGauges: text.includes('Withdrawal Speed & Reliability'),
      hasQuotes: text.includes('What Verified Traders Say'),
      hasWatchouts: text.includes('Trader Watchouts'),
    };
  });
  console.log('Section Text Audit:', textAudit);

  // Test Quote Filter Tabs
  console.log('Testing Quote Filter Tabs...');
  const positiveTab = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#community-reviews button'));
    const posBtn = btns.find(b => b.innerText.includes('Positive Praise'));
    if (posBtn) {
      posBtn.click();
      return true;
    }
    return false;
  });
  console.log('Clicked Positive Praise Tab:', positiveTab);
  await new Promise(r => setTimeout(r, 500));

  const watchoutTab = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#community-reviews button'));
    const wBtn = btns.find(b => b.innerText.includes('Trader Watchouts'));
    if (wBtn) {
      wBtn.click();
      return true;
    }
    return false;
  });
  console.log('Clicked Trader Watchouts Tab:', watchoutTab);
  await new Promise(r => setTimeout(r, 500));

  // Font size check: Ensure minimum text size >= 13px in the new section
  const fontAudit = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return { pass: false, count: 0 };
    const elements = Array.from(sec.querySelectorAll('*'));
    const violating = [];
    for (const el of elements) {
      if (el.children.length === 0 && el.innerText && el.innerText.trim().length > 0) {
        const style = window.getComputedStyle(el);
        const px = parseFloat(style.fontSize);
        if (px < 12.9) {
          violating.push({ tag: el.tagName, text: el.innerText.slice(0, 25), size: px });
        }
      }
    }
    return {
      pass: violating.length === 0,
      violatingCount: violating.length,
      violating: violating.slice(0, 5)
    };
  });
  console.log('Font Size Audit (min 13px rule):', fontAudit);

  // Mobile Viewport Audit
  console.log('Testing mobile viewport (390x844)...');
  await page.setViewport({ width: 390, height: 844 });
  await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (sec) sec.scrollIntoView();
  });
  await new Promise(r => setTimeout(r, 1000));
  const ssMobile = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/aggregated_reviews_mobile.png';
  await page.screenshot({ path: ssMobile, fullPage: false });
  console.log('Mobile Screenshot captured:', ssMobile);

  // Check console errors
  console.log('Total Console Errors:', consoleErrors.length);
  if (consoleErrors.length > 0) {
    console.log('Console Errors detected:', consoleErrors);
  } else {
    console.log('PASS: 0 Console Errors!');
  }

  await browser.close();
  console.log('Verification script completed successfully.');
})();
