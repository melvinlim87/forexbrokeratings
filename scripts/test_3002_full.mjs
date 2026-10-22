import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

(async () => {
  console.log('--- Starting Comprehensive Localhost:3002 Verification ---');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1000']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => consoleErrors.push(err.message));

  const url = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';
  console.log(`Navigating to ${url}...`);
  const response = await page.goto(url, { waitUntil: 'networkidle2' });
  console.log(`HTTP Status: ${response.status()}`);

  // Clear any previous test auth in localStorage to ensure pristine initial state
  await page.evaluate(() => {
    localStorage.removeItem('fbr_user');
    window.location.reload();
  });
  await page.waitForNavigation({ waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1500));

  // 1. Verify Aggregated Reviews Section
  console.log('\n[1] Verifying Aggregated Multi-Source Reviews & Trader Sentiment...');
  const aggReviews = await page.evaluate(() => {
    const el = document.getElementById('community-reviews');
    if (!el) return null;
    return {
      exists: true,
      title: el.querySelector('h2')?.innerText,
      compositeScore: el.querySelector('.text-5xl')?.innerText,
      totalCount: el.querySelector('.text-slate-400')?.innerText,
      sourceCards: Array.from(el.querySelectorAll('.grid.grid-cols-1.gap-4 > div')).length,
      hasTrustpilot: el.innerText.includes('Trustpilot'),
      hasFPA: el.innerText.includes('Forex Peace Army'),
      hasReddit: el.innerText.includes('Reddit Community'),
      hasFXEmpire: el.innerText.includes('FXEmpire')
    };
  });
  console.log('Aggregated Reviews Data:', aggReviews);

  // Scroll to Aggregated Reviews and take screenshot
  await page.evaluate(() => {
    document.getElementById('community-reviews')?.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 500));
  const ssAgg = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/test3002_aggregated_reviews.png';
  await page.screenshot({ path: ssAgg });
  console.log('Screenshot saved:', ssAgg);

  // 2. Test Quote Filtering
  console.log('\n[2] Testing Quote Filtering Tabs in Aggregated Reviews...');
  const quotesInitial = await page.evaluate(() => {
    const quotes = Array.from(document.querySelectorAll('#community-reviews .p-5.rounded-2xl'));
    return quotes.length;
  });
  console.log('Initial quotes count:', quotesInitial);

  // Click "Trader Watchouts" filter
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#community-reviews button'));
    const b = btns.find(x => x.innerText.includes('Trader Watchouts'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 400));

  const quotesFiltered = await page.evaluate(() => {
    const quotes = Array.from(document.querySelectorAll('#community-reviews .p-5.rounded-2xl'));
    return {
      count: quotes.length,
      sampleText: quotes[0]?.innerText.substring(0, 100)
    };
  });
  console.log('Filtered quotes count:', quotesFiltered);

  // Click back to "All Quotes"
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('#community-reviews button'));
    const b = btns.find(x => x.innerText.includes('All Quotes'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 400));

  // 3. Verify In-Depth Audit Report (Locked Initial State)
  console.log('\n[3] Verifying In-Depth Audit Report Dropdown & Gated State...');
  await page.evaluate(() => {
    document.getElementById('review')?.scrollIntoView({ behavior: 'instant' });
  });
  await new Promise(r => setTimeout(r, 500));

  const auditStateBefore = await page.evaluate(() => {
    const p1 = document.getElementById('pointer-0');
    const p2 = document.getElementById('pointer-1');
    const p3 = document.getElementById('pointer-2');
    const blurredArea = document.querySelector('div[style*="filter: blur"]');
    const lockOverlay = document.querySelector('h3');
    const hasLockHeading = Array.from(document.querySelectorAll('h3')).some(h => 
      h.innerText.includes('Unlock Complete In-Depth Broker Audit Report')
    );

    return {
      p1Exists: !!p1,
      p2Exists: !!p2,
      p3Exists: !!p3,
      hasBlurredArea: !!blurredArea,
      hasLockOverlay: hasLockHeading
    };
  });
  console.log('Locked Audit Report State:', auditStateBefore);

  const ssAuditLocked = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/test3002_audit_locked.png';
  await page.screenshot({ path: ssAuditLocked });
  console.log('Screenshot saved:', ssAuditLocked);

  // 4. Test Dropdown Pointer Interaction
  console.log('\n[4] Testing Pointer 1 dropdown collapse/expand...');
  const p1ExpandedBefore = await page.evaluate(() => 
    document.getElementById('btn-pointer-0')?.getAttribute('aria-expanded')
  );
  await page.click('#btn-pointer-0');
  await new Promise(r => setTimeout(r, 400));
  const p1ExpandedAfter = await page.evaluate(() => 
    document.getElementById('btn-pointer-0')?.getAttribute('aria-expanded')
  );
  console.log(`Pointer 1 aria-expanded before: ${p1ExpandedBefore} -> after click: ${p1ExpandedAfter}`);

  // Click again to re-expand
  await page.click('#btn-pointer-0');
  await new Promise(r => setTimeout(r, 400));

  // 5. Open Sign-In / Sign-Up Modal
  console.log('\n[5] Testing Sign-Up / Unlock Flow...');
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.innerText.includes('Sign Up Free') || x.innerText.includes('Unlock All Free'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 600));

  const ssModal = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/test3002_auth_modal.png';
  await page.screenshot({ path: ssModal });
  console.log('Screenshot saved:', ssModal);

  // 6. Fill and Submit Form
  console.log('Filling in Free Member credentials...');
  await page.type('input[type="email"]', 'melvin.vip@forexratings.com', { delay: 40 });
  await page.type('input[type="password"]', 'ForexPro2026!', { delay: 40 });
  await page.click('button[type="submit"]');
  console.log('Submitted Free Sign In form...');
  await new Promise(r => setTimeout(r, 1200));

  // 7. Verify Unlocked State
  console.log('\n[7] Verifying Unlocked Audit Report State...');
  const auditStateAfter = await page.evaluate(() => {
    const text = document.body.innerText;
    const blurredArea = document.querySelector('div[style*="filter: blur"]');
    const allPointers = Array.from(document.querySelectorAll('[id^="pointer-"]'));
    return {
      isUnlockedBannerVisible: text.includes('Full In-Depth Audit Report Unlocked'),
      hasFreeMemberBadge: text.includes('Free Member'),
      blurredAreaRemoved: !blurredArea,
      totalInteractivePointers: allPointers.length
    };
  });
  console.log('Unlocked State Result:', auditStateAfter);

  const ssAuditUnlocked = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/test3002_audit_unlocked.png';
  await page.screenshot({ path: ssAuditUnlocked });
  console.log('Screenshot saved:', ssAuditUnlocked);

  // 8. Audit Font Sizes (>= 13px rule)
  console.log('\n[8] Auditing font sizes for user rule compliance (>= 13px)...');
  const fontSizeViolations = await page.evaluate(() => {
    const all = Array.from(document.querySelectorAll('body *'));
    const violations = [];
    for (const el of all) {
      if (el.children.length > 0) continue; // leaf nodes only
      const txt = (el.innerText || el.textContent || '').trim();
      if (!txt) continue;
      const fs = window.getComputedStyle(el).fontSize;
      const val = parseFloat(fs);
      if (val < 13) {
        violations.push({ tag: el.tagName, class: el.className, text: txt.slice(0, 30), size: fs });
      }
    }
    return violations.slice(0, 10);
  });
  console.log('Font size violations count (<13px):', fontSizeViolations.length);
  if (fontSizeViolations.length > 0) {
    console.log('Sample violations:', fontSizeViolations);
  }

  // 9. Check Console Errors
  console.log('\n[9] Console Error Summary:');
  console.log(`Total console errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors);
  } else {
    console.log('SUCCESS: 0 console errors detected!');
  }

  await browser.close();
  console.log('\n--- All Verifications on Port 3002 Finished Successfully! ---');
})();
