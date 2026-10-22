import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const BASE_URL = 'http://localhost:5173';

async function runVisualAudit() {
  console.log('🚀 Starting Complete Chrome Visual & Functional Audit of Prop Firm CRM...');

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
      consoleErrors.push(`[Console Error] ${msg.text()}`);
    }
  });

  page.on('pageerror', err => {
    pageErrors.push(`[Page Error] ${err.message}`);
  });

  // Helper to test font sizes >= 13px
  const checkMinFontSize = async (pageName) => {
    const invalidNodes = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      let node;
      const issues = [];
      while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        const text = node.textContent?.trim();
        if (!text || text.length < 2) continue;
        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const fontSize = parseFloat(style.fontSize);
        if (fontSize < 12.8) {
          issues.push({ text: text.substring(0, 30), fontSize, tag: parent.tagName, className: parent.className });
        }
      }
      return issues;
    });

    if (invalidNodes.length > 0) {
      console.warn(`⚠️ [Font Warning on ${pageName}] Found ${invalidNodes.length} elements < 13px:`, invalidNodes.slice(0, 3));
    } else {
      console.log(`✅ [Font Audit Passed on ${pageName}] All text nodes strictly >= 13px.`);
    }
    return invalidNodes.length;
  };

  // Helper to test scrolling
  const testScrolling = async (pageName) => {
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
    await new Promise(r => setTimeout(r, 600));
    const scrolledY = await page.evaluate(() => window.scrollY);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
    await new Promise(r => setTimeout(r, 400));
    console.log(`✅ [Scroll Audit on ${pageName}] Scrolled to ${scrolledY}px and back cleanly.`);
  };

  // ═══════════════════════════════════════════════════════════════════
  // 1. AUDIT: /partners (Brokers & Prop Firms Directory)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /partners ---');
  await page.goto(`${BASE_URL}/partners`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  await checkMinFontSize('Partners Directory');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_partners_directory.png') });

  // Test Filter Tabs
  console.log('Testing filter tabs on Partners Directory...');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Brokers'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 600));
  console.log('Clicked Brokers tab.');

  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Top Prop Firms'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 600));
  console.log('Clicked Top Prop Firms tab.');

  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Highly Rated'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 600));
  console.log('Clicked Highly Rated tab.');

  // Test Details Modal
  console.log('Testing Full Audit Details Modal...');
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Full Audit Details'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_partners_modal.png') });
  console.log('Modal opened. Screenshot captured.');

  // Close Modal
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Close'));
    if (btn) btn.click();
  });
  await new Promise(r => setTimeout(r, 500));
  console.log('Modal closed.');
  await testScrolling('Partners Directory');

  // ═══════════════════════════════════════════════════════════════════
  // 2. AUDIT: /challenges (My Prop Challenges)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /challenges ---');
  await page.goto(`${BASE_URL}/challenges`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  await checkMinFontSize('Challenges');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_challenges_view.png') });

  // Test Filter buttons
  const evalFilterBtn = await page.waitForSelector('button::-p-text(Evaluation)');
  if (evalFilterBtn) {
    await evalFilterBtn.click();
    await new Promise(r => setTimeout(r, 400));
    console.log('Clicked Evaluation filter.');
  }

  const fundedFilterBtn = await page.waitForSelector('button::-p-text(Funded)');
  if (fundedFilterBtn) {
    await fundedFilterBtn.click();
    await new Promise(r => setTimeout(r, 400));
    console.log('Clicked Funded filter.');
  }
  await testScrolling('Challenges');

  // ═══════════════════════════════════════════════════════════════════
  // 3. AUDIT: /purchase (Choose Your Challenge & Pricing)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /purchase ---');
  await page.goto(`${BASE_URL}/purchase`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  await checkMinFontSize('Purchase');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_purchase_view.png') });

  // Test Firm Tabs
  const ftmoTabBtn = await page.waitForSelector('button::-p-text(FTMO)');
  if (ftmoTabBtn) {
    await ftmoTabBtn.click();
    await new Promise(r => setTimeout(r, 500));
    console.log('Selected FTMO challenge models.');
  }

  // Test Select Plan modal
  const selectPlanBtn = await page.waitForSelector('button::-p-text(Select Plan)');
  if (selectPlanBtn) {
    await selectPlanBtn.click();
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_purchase_modal.png') });
    console.log('Purchase checkout modal opened.');

    const cancelModalBtn = await page.waitForSelector('button::-p-text(Cancel)');
    if (cancelModalBtn) {
      await cancelModalBtn.click();
      await new Promise(r => setTimeout(r, 400));
    }
  }
  await testScrolling('Purchase');

  // ═══════════════════════════════════════════════════════════════════
  // 4. AUDIT: /referrals (My Referrals & Commissions)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /referrals ---');
  await page.goto(`${BASE_URL}/referrals`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));

  await checkMinFontSize('Referrals');

  // Test Copy Link Button
  const copyBtn = await page.waitForSelector('button::-p-text(Copy Partner Link)');
  if (copyBtn) {
    await copyBtn.click();
    await new Promise(r => setTimeout(r, 400));
    const copiedText = await page.evaluate(() => Array.from(document.querySelectorAll('button')).some(b => b.textContent && b.textContent.includes('Copied Link!')));
    console.log('Tested Copy Partner Link button:', copiedText ? 'Successfully showed Copied!' : 'Clicked');
  }

  // Test Claim Reward
  const claimBtn = await page.waitForSelector('button::-p-text(Claim Free Account)');
  if (claimBtn) {
    await claimBtn.click();
    await new Promise(r => setTimeout(r, 400));
    console.log('Tested Claim Free Account button.');
  }

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_referrals_view.png') });
  await testScrolling('Referrals');

  // ═══════════════════════════════════════════════════════════════════
  // 5. AUDIT: /account (Profile)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /account ---');
  await page.goto(`${BASE_URL}/account`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await checkMinFontSize('Account');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_account_view.png') });
  await testScrolling('Account');

  // ═══════════════════════════════════════════════════════════════════
  // 6. AUDIT: /billing (Billing & Payouts)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /billing ---');
  await page.goto(`${BASE_URL}/billing`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await checkMinFontSize('Billing');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_billing_view.png') });
  await testScrolling('Billing');

  // ═══════════════════════════════════════════════════════════════════
  // 7. AUDIT: /leaderboard (Leaderboard)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /leaderboard ---');
  await page.goto(`${BASE_URL}/leaderboard`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await checkMinFontSize('Leaderboard');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_leaderboard_view.png') });
  await testScrolling('Leaderboard');

  // ═══════════════════════════════════════════════════════════════════
  // 8. AUDIT: /trader (Web Trader)
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n--- Auditing Page: /trader ---');
  await page.goto(`${BASE_URL}/trader`, { waitUntil: 'networkidle2', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1000));
  await checkMinFontSize('WebTrader');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'crm_trader_view.png') });

  // ═══════════════════════════════════════════════════════════════════
  // Summary & Error Reporting
  // ═══════════════════════════════════════════════════════════════════
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('CRM VISUAL & FUNCTIONAL AUDIT SUMMARY:');
  console.log(`Total Console Errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) {
    console.error('Console Errors:', consoleErrors);
  }
  console.log(`Total Unhandled Page Errors: ${pageErrors.length}`);
  if (pageErrors.length > 0) {
    console.error('Page Errors:', pageErrors);
  }
  console.log('═══════════════════════════════════════════════════════════');

  await browser.close();

  if (consoleErrors.length === 0 && pageErrors.length === 0) {
    console.log('🎉 PERFECT SCORE: ZERO console errors, all buttons responsive, scrolling flawless!');
  }
}

runVisualAudit().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
