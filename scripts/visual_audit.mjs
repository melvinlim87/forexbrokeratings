import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const TARGET_URL = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';

async function runAudit() {
  console.log('🚀 Starting Puppeteer Visual & Functional Audit in Google Chrome...');
  
  const consoleLogs = [];
  const consoleErrors = [];
  const pageErrors = [];

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1080'],
    defaultViewport: { width: 1440, height: 1080 }
  });

  const page = await browser.newPage();

  page.on('console', msg => {
    const text = msg.text();
    const type = msg.type();
    consoleLogs.push({ type, text });
    if (type === 'error') {
      consoleErrors.push(text);
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  console.log(`🌐 Navigating to: ${TARGET_URL}`);
  await page.goto(TARGET_URL, { waitUntil: 'networkidle2', timeout: 35000 });

  // Clear any existing localStorage fx_trader_auth to test guest/locked state first
  await page.evaluate(() => {
    localStorage.removeItem('fx_trader_auth');
  });
  await page.reload({ waitUntil: 'networkidle2' });

  // Scroll down to the audit report section
  await page.evaluate(() => {
    const auditSection = document.getElementById('review') || document.querySelector('.audit-report-container');
    if (auditSection) {
      auditSection.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  });

  await new Promise(r => setTimeout(r, 1500));

  // Check pointers on page
  const auditInfo = await page.evaluate(() => {
    const container = document.querySelector('.audit-report-container');
    if (!container) return { error: 'Audit container not found' };

    const pointerButtons = Array.from(container.querySelectorAll('button[id^="btn-pointer-"]'));
    const blurOverlay = document.querySelector('.backdrop-blur-xl');
    const overlayText = blurOverlay ? blurOverlay.innerText : '';
    const toolbar = container.querySelector('.flex.flex-wrap.items-center.justify-between');

    return {
      pointerCount: pointerButtons.length,
      firstThreeIds: pointerButtons.slice(0, 3).map(btn => btn.id),
      firstThreeTitles: pointerButtons.slice(0, 3).map(btn => btn.innerText.replace(/\n+/g, ' ').trim()),
      hasOverlayCard: !!blurOverlay,
      overlayTextSnippet: overlayText.slice(0, 150),
      toolbarText: toolbar ? toolbar.innerText.replace(/\n+/g, ' ').trim() : ''
    };
  });

  console.log('📊 Audit Section Analysis (Locked State):', JSON.stringify(auditInfo, null, 2));

  // Scroll to overlay card for locked screenshot
  await page.evaluate(() => {
    const overlay = document.querySelector('.backdrop-blur-xl') || document.querySelector('.audit-report-container');
    if (overlay) {
      overlay.scrollIntoView({ behavior: 'instant', block: 'center' });
    }
  });
  await new Promise(r => setTimeout(r, 600));

  // Take locked screenshot showing the blur & overlay
  const lockedScreenshotPath = path.join(ARTIFACT_DIR, 'audit_report_locked.png');
  await page.screenshot({ path: lockedScreenshotPath, fullPage: false });
  console.log(`📸 Saved locked view screenshot to: ${lockedScreenshotPath}`);

  // Test 1: Test accordion toggle on Pointer 1
  console.log('🔄 Testing Dropdown Accordion Toggle on Pointer 1 (#btn-pointer-0)...');
  const initialExpanded = await page.evaluate(() => {
    const btn = document.getElementById('btn-pointer-0');
    return btn ? btn.getAttribute('aria-expanded') : null;
  });

  // Click to collapse
  await page.click('#btn-pointer-0');
  await new Promise(r => setTimeout(r, 400));
  const collapsedExpanded = await page.evaluate(() => {
    const btn = document.getElementById('btn-pointer-0');
    const content = document.getElementById('content-pointer-0');
    return {
      ariaExpanded: btn ? btn.getAttribute('aria-expanded') : null,
      contentExists: !!content
    };
  });

  // Click to expand again
  await page.click('#btn-pointer-0');
  await new Promise(r => setTimeout(r, 400));
  const reexpandedExpanded = await page.evaluate(() => {
    const btn = document.getElementById('btn-pointer-0');
    const content = document.getElementById('content-pointer-0');
    return {
      ariaExpanded: btn ? btn.getAttribute('aria-expanded') : null,
      contentExists: !!content
    };
  });

  console.log(`Dropdown toggle test on #btn-pointer-0:
  - Initial: ${initialExpanded}
  - After 1st Click (Collapse): aria-expanded=${collapsedExpanded.ariaExpanded}, contentExists=${collapsedExpanded.contentExists}
  - After 2nd Click (Expand): aria-expanded=${reexpandedExpanded.ariaExpanded}, contentExists=${reexpandedExpanded.contentExists}`);

  // Test 2: Test 1-Click Instant Demo Access
  console.log('🔑 Testing Sign-In Unlock Flow via 1-Click Instant Demo...');
  const unlockBtnText = await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const demoBtn = buttons.find(b => b.innerText && b.innerText.includes('1-Click Instant Demo Unlock'));
    if (demoBtn) {
      demoBtn.click();
      return 'Clicked 1-Click Instant Demo Unlock';
    }
    return '1-Click button not found';
  });
  console.log('Unlock action:', unlockBtnText);

  await new Promise(r => setTimeout(r, 1500));

  // Check state after unlock
  const unlockedInfo = await page.evaluate(() => {
    const container = document.querySelector('.audit-report-container');
    const authStatus = localStorage.getItem('fx_trader_auth');
    const blurOverlays = Array.from(document.querySelectorAll('.backdrop-blur-xl')).filter(el => el.innerText.includes('Sign Up Free to Unlock'));
    const allPointerButtons = container ? Array.from(container.querySelectorAll('button[id^="btn-pointer-"]')) : [];

    return {
      isAuthenticatedInStorage: !!authStatus,
      authUserData: authStatus ? JSON.parse(authStatus) : null,
      activeBlurOverlaysCount: blurOverlays.length,
      totalInteractivePointerButtons: allPointerButtons.length,
      first5PointerTitles: allPointerButtons.slice(0, 5).map(b => b.innerText.replace(/\n+/g, ' ').trim()),
      headerMemberBadge: document.body.innerText.includes('Free Member: Active'),
      toolbarMemberBadge: container ? container.innerText.includes('Unlocked') : false
    };
  });

  console.log('🔓 Unlocked State Verification:', JSON.stringify(unlockedInfo, null, 2));

  // Expand pointer 07 (2.2 CySEC) to show the exact table and protections from user screenshot
  console.log('🔍 Expanding Pointer 07 (2.2 CySEC)...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button[id^="btn-pointer-"]'));
    const cysecBtn = buttons.find(b => b.innerText.includes('CySEC'));
    if (cysecBtn) {
      cysecBtn.click();
      cysecBtn.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  });
  await new Promise(r => setTimeout(r, 800));

  // Take unlocked screenshot showing CySEC expanded dropdown
  const unlockedScreenshotPath = path.join(ARTIFACT_DIR, 'audit_report_unlocked.png');
  await page.screenshot({ path: unlockedScreenshotPath, fullPage: false });
  console.log(`📸 Saved unlocked view screenshot to: ${unlockedScreenshotPath}`);

  // Check console errors
  console.log(`\n🔍 Console Error Check: ${consoleErrors.length} console errors, ${pageErrors.length} page errors.`);
  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors);
  }
  if (pageErrors.length > 0) {
    console.log('Page errors:', pageErrors);
  }

  await browser.close();
  console.log('🎉 Visual and Functional Audit completed successfully!');
}

runAudit().catch(err => {
  console.error('❌ Audit script failed:', err);
  process.exit(1);
});
