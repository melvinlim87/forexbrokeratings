import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';

async function audit() {
  console.log('🚀 Launching Chrome for Dark Green UI Verification...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1080'],
    defaultViewport: { width: 1440, height: 1080 }
  });

  const page = await browser.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  // 1. TEST FRONT PAGE (http://localhost:3002/)
  console.log('🌐 Navigating to front page: http://localhost:3002/');
  await page.goto('http://localhost:3002/', { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 2000));

  const frontPageColors = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const canvas = document.querySelector('.preview-hero-shell') || document.querySelector('.preview-hero-root');
    const canvasBg = canvas ? window.getComputedStyle(canvas).backgroundColor : 'none';
    const hasGlobe = !!document.querySelector('canvas') || !!document.querySelector('.globe-container');
    const header = document.querySelector('header');
    const headerBg = header ? window.getComputedStyle(header).backgroundColor : 'none';
    return { bodyBg, canvasBg, hasGlobe, headerBg };
  });
  console.log('Front Page Inspection:', frontPageColors);

  const frontpageImg = path.join(ARTIFACT_DIR, 'frontpage_earthglobe_darkgreen.png');
  await page.screenshot({ path: frontpageImg, fullPage: false });
  console.log(`📸 Saved front page screenshot to: ${frontpageImg}`);

  // 2. TEST BROKER REVIEW (http://localhost:3002/preview-hero/brokers/admiral-markets/)
  console.log('🌐 Navigating to broker review: http://localhost:3002/preview-hero/brokers/admiral-markets/');
  await page.goto('http://localhost:3002/preview-hero/brokers/admiral-markets/', { waitUntil: 'networkidle2', timeout: 30000 });
  
  // Clear any existing auth to test guest/locked state first
  await page.evaluate(() => {
    localStorage.removeItem('fx_trader_auth');
  });
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));

  const reviewColors = await page.evaluate(() => {
    const bodyBg = window.getComputedStyle(document.body).backgroundColor;
    const root = document.querySelector('.preview-hero-root');
    const rootBg = root ? window.getComputedStyle(root).backgroundColor : 'none';
    // Check if AggregatedReviewsSection is at top
    const hasAggregatedSectionNearTop = !!document.querySelector('[data-testid="aggregated-reviews-top"]') || !!document.querySelector('.aggregated-reviews-card');
    // Check if original ReviewsPanel exists
    const hasReviewsPanel = !!document.getElementById('reviews');
    // Check audit report dropdown pointers
    const pointers = document.querySelectorAll('[id^="pointer-"]');
    const blurOverlay = !!document.querySelector('.backdrop-blur-md') || !!document.querySelector('.audit-report-container button');

    // Sample pixel rgb of the background
    return {
      bodyBg,
      rootBg,
      hasAggregatedSectionNearTop,
      hasReviewsPanel,
      pointersCount: pointers.length,
      blurOverlay
    };
  });
  console.log('Broker Review Inspection:', reviewColors);

  // Take screenshot of top of broker review
  const reviewTopImg = path.join(ARTIFACT_DIR, 'admiral_markets_darkgreen_top.png');
  await page.screenshot({ path: reviewTopImg, fullPage: false });

  // Scroll to In-Depth Audit Report
  await page.evaluate(() => {
    const audit = document.getElementById('review') || document.querySelector('.audit-report-container');
    if (audit) audit.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 1000));

  const lockedImg = path.join(ARTIFACT_DIR, 'admiral_markets_darkgreen_audit_locked.png');
  await page.screenshot({ path: lockedImg, fullPage: false });
  console.log(`📸 Saved locked audit screenshot to: ${lockedImg}`);

  // Test opening Auth Modal
  console.log('🔑 Clicking Unlock button to test Auth Modal...');
  const unlockBtnClicked = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const unlockBtn = btns.find(b => b.textContent?.includes('Unlock Free In-Depth Audit') || b.textContent?.includes('Sign In to Unlock') || b.textContent?.includes('Unlock'));
    if (unlockBtn) {
      unlockBtn.click();
      return true;
    }
    return false;
  });
  await new Promise(r => setTimeout(r, 800));

  const modalImg = path.join(ARTIFACT_DIR, 'admiral_markets_darkgreen_auth_modal.png');
  await page.screenshot({ path: modalImg, fullPage: false });
  console.log(`📸 Saved auth modal screenshot to: ${modalImg}`);

  // Test signing in to unlock full audit report
  console.log('🔓 Clicking 1-Click Quick Unlock in modal...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const instantBtn = btns.find(b => b.textContent?.includes('1-Click Quick Unlock'));
    if (instantBtn) instantBtn.click();
  });
  await new Promise(r => setTimeout(r, 1500));

  const unlockedImg = path.join(ARTIFACT_DIR, 'admiral_markets_darkgreen_audit_unlocked.png');
  await page.screenshot({ path: unlockedImg, fullPage: false });
  console.log(`📸 Saved unlocked audit screenshot to: ${unlockedImg}`);

  // Scroll to original ReviewsPanel to verify it is present
  await page.evaluate(() => {
    const rev = document.getElementById('reviews');
    if (rev) rev.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 800));

  const reviewsPanelImg = path.join(ARTIFACT_DIR, 'admiral_markets_darkgreen_reviews_panel.png');
  await page.screenshot({ path: reviewsPanelImg, fullPage: false });
  console.log(`📸 Saved original ReviewsPanel screenshot to: ${reviewsPanelImg}`);

  // Font size check
  const fontViolations = await page.evaluate(() => {
    const elements = Array.from(document.querySelectorAll('p, span, div, h1, h2, h3, h4, th, td, a, button, label'));
    const bad = [];
    for (const el of elements) {
      const text = el.textContent?.trim();
      if (!text || text.length === 0 || el.children.length > 2) continue;
      const size = parseFloat(window.getComputedStyle(el).fontSize);
      if (size < 13 && el.offsetParent !== null) {
        bad.push({ text: text.slice(0, 30), size });
      }
    }
    return bad.slice(0, 10);
  });
  console.log(`Font Size Violations (<13px): ${fontViolations.length}`, fontViolations);
  console.log(`Console Errors: ${consoleErrors.length}`, consoleErrors);

  await browser.close();
  console.log('✅ Visual and functional audit completed successfully!');
}

audit().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
