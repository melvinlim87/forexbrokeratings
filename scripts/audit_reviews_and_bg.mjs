import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const TARGET_URL = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';

async function run() {
  console.log('🚀 Starting Visual Audit of Reviews & Background in Google Chrome...');

  const consoleErrors = [];
  const pageErrors = [];

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  console.log(`Navigating to ${TARGET_URL}...`);
  await page.goto(TARGET_URL, { waitUntil: 'networkidle2', timeout: 35000 });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Scroll to reviews section
  const reviewsSectionExists = await page.evaluate(() => {
    const el = document.getElementById('community-reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
      return true;
    }
    return false;
  });

  console.log('Reviews section found:', reviewsSectionExists);
  await new Promise(r => setTimeout(r, 1000));

  // Screenshot 1: All Platforms Overview
  const ssPathAll = path.join(ARTIFACT_DIR, 'audit_reviews_all_platforms.png');
  await page.screenshot({ path: ssPathAll, fullPage: false });
  console.log('Saved screenshot:', ssPathAll);

  // 2. Click Trustpilot filter tab
  console.log('Clicking Trustpilot tab...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const tpBtn = buttons.find(b => b.textContent && b.textContent.includes('Trustpilot'));
    if (tpBtn) tpBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const ssPathTrustpilot = path.join(ARTIFACT_DIR, 'audit_reviews_trustpilot_selected.png');
  await page.screenshot({ path: ssPathTrustpilot, fullPage: false });
  console.log('Saved Trustpilot screenshot:', ssPathTrustpilot);

  // 3. Click Reddit tab
  console.log('Clicking Reddit tab...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const redditBtn = buttons.find(b => b.textContent && b.textContent.includes('Reddit'));
    if (redditBtn) redditBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const ssPathReddit = path.join(ARTIFACT_DIR, 'audit_reviews_reddit_selected.png');
  await page.screenshot({ path: ssPathReddit, fullPage: false });
  console.log('Saved Reddit screenshot:', ssPathReddit);

  // 4. Click Forex Peace Army tab
  console.log('Clicking FPA tab...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const fpaBtn = buttons.find(b => b.textContent && (b.textContent.includes('Forex Peace') || b.textContent.includes('FPA')));
    if (fpaBtn) fpaBtn.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const ssPathFPA = path.join(ARTIFACT_DIR, 'audit_reviews_fpa_selected.png');
  await page.screenshot({ path: ssPathFPA, fullPage: false });
  console.log('Saved FPA screenshot:', ssPathFPA);

  // 5. Check background grid lines
  const bgGridCheck = await page.evaluate(() => {
    const meshBg = document.querySelector('.ph-mesh-bg');
    let afterBgImage = '';
    if (meshBg) {
      afterBgImage = window.getComputedStyle(meshBg, '::after').backgroundImage;
    }
    const gridElements = document.querySelectorAll('.ph-grid-bg');
    return {
      meshBgAfterBgImage: afterBgImage,
      gridElementsCount: gridElements.length
    };
  });
  console.log('Background grid check:', bgGridCheck);

  // 6. Check font sizes inside community-reviews
  const fontCheck = await page.evaluate(() => {
    const container = document.getElementById('community-reviews');
    if (!container) return { minFontSize: 0, smallElements: [] };
    const allTextEls = container.querySelectorAll('*');
    let minSize = 999;
    const small = [];
    allTextEls.forEach(el => {
      if (el.children.length === 0 && el.textContent.trim().length > 0) {
        const size = parseFloat(window.getComputedStyle(el).fontSize);
        if (size < minSize) minSize = size;
        if (size < 13) {
          small.push({ tag: el.tagName, text: el.textContent.trim().slice(0, 30), size });
        }
      }
    });
    return { minSize, smallCount: small.length, smallExamples: small.slice(0, 5) };
  });
  console.log('Font size check:', fontCheck);

  console.log('Console Errors:', consoleErrors);
  console.log('Page Errors:', pageErrors);

  await browser.close();
  console.log('✅ Audit Completed Successfully!');
}

run().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
