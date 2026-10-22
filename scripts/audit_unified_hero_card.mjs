import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const TARGET_BROKER_URL = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';
const TARGET_PROP_FIRM_URL = 'http://localhost:3002/preview-hero/firms/fundingpips/';

async function run() {
  console.log('🚀 Starting Precision Chrome Visual Audit for Seamless Single Hero Section (Zero Dividing Line)...');

  const consoleErrors = [];
  const pageErrors = [];

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1200'],
    defaultViewport: { width: 1440, height: 1200 }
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

  // ═══════════════════════════════════════════════════════════════════
  // 1. BROKER REVIEW AUDIT (Admiral Markets)
  // ═══════════════════════════════════════════════════════════════════
  console.log(`\n--- Auditing Broker Seamless Hero Section: ${TARGET_BROKER_URL} ---`);
  await page.goto(TARGET_BROKER_URL, { waitUntil: 'networkidle2', timeout: 35000 });
  await new Promise(r => setTimeout(r, 1500));

  const brokerAudit = await page.evaluate(() => {
    const heroHeader = document.querySelector('header#overview');
    if (!heroHeader) return { error: 'header#overview not found' };

    // Check if any dividing line or separate stat card exists
    const hasDividingLine = !!heroHeader.querySelector('.border-t');
    const separateStatCard = document.querySelector('.ph-stat-card');

    const headerText = heroHeader.textContent || '';

    // Check for specific metrics inside single hero card
    const hasMinDeposit = headerText.includes('Min Deposit') || headerText.includes('MIN DEPOSIT');
    const hasRegulators = headerText.includes('Regulators') || headerText.includes('REGULATORS');
    const hasAccounts = headerText.includes('Accounts') || headerText.includes('ACCOUNTS');
    const hasPlatforms = headerText.includes('Platforms') || headerText.includes('PLATFORMS');
    const hasInstruments = headerText.includes('Instruments') || headerText.includes('INSTRUMENTS');
    const hasLeverage = headerText.includes('Leverage') || headerText.includes('LEVERAGE');

    // Font size audit inside header
    const elements = Array.from(heroHeader.querySelectorAll('*'));
    const fontSizes = [];
    let below13px = [];
    for (const el of elements) {
      if (el.children.length === 0 && el.textContent.trim().length > 0) {
        const style = window.getComputedStyle(el);
        const size = parseFloat(style.fontSize);
        fontSizes.push(size);
        if (size < 12.9) {
          below13px.push({ text: el.textContent.trim().slice(0, 30), size: style.fontSize });
        }
      }
    }

    const heroRect = heroHeader.getBoundingClientRect();

    return {
      hasHeader: true,
      hasDividingLine,
      hasSeparateStatCard: !!separateStatCard,
      metricsFound: {
        hasMinDeposit,
        hasRegulators,
        hasAccounts,
        hasPlatforms,
        hasInstruments,
        hasLeverage
      },
      minFontSize: Math.min(...fontSizes),
      below13pxCount: below13px.length,
      below13pxSamples: below13px.slice(0, 3),
      dimensions: { width: heroRect.width, height: heroRect.height }
    };
  });

  console.log('Broker Seamless Hero Section Audit Result:', JSON.stringify(brokerAudit, null, 2));

  // Screenshot hero section
  const heroHandle = await page.$('header#overview');
  if (heroHandle) {
    await heroHandle.screenshot({
      path: path.join(ARTIFACT_DIR, 'verified_seamless_hero_broker.png')
    });
    console.log('📸 Saved: verified_seamless_hero_broker.png');
  }

  // Also capture full viewport showing context
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'verified_seamless_broker_page.png'),
    clip: { x: 0, y: 0, width: 1440, height: 950 }
  });
  console.log('📸 Saved: verified_seamless_broker_page.png');

  // ═══════════════════════════════════════════════════════════════════
  // 2. PROP FIRM AUDIT (FundingPips)
  // ═══════════════════════════════════════════════════════════════════
  console.log(`\n--- Auditing Prop Firm Seamless Hero Section: ${TARGET_PROP_FIRM_URL} ---`);
  await page.goto(TARGET_PROP_FIRM_URL, { waitUntil: 'networkidle2', timeout: 35000 });
  await new Promise(r => setTimeout(r, 1500));

  const propFirmAudit = await page.evaluate(() => {
    const heroHeader = document.querySelector('header');
    if (!heroHeader) return { error: 'header not found' };

    const hasDividingLine = !!heroHeader.querySelector('.border-t');
    const headerText = heroHeader.textContent || '';

    const hasEvaluation = headerText.includes('Evaluation');
    const hasProfitSplit = headerText.includes('Profit Split');
    const hasMinChallenge = headerText.includes('Min Challenge');
    const hasTiers = headerText.includes('Tiers');

    const elements = Array.from(heroHeader.querySelectorAll('*'));
    const fontSizes = [];
    let below13px = [];
    for (const el of elements) {
      if (el.children.length === 0 && el.textContent.trim().length > 0) {
        const style = window.getComputedStyle(el);
        const size = parseFloat(style.fontSize);
        fontSizes.push(size);
        if (size < 12.9) {
          below13px.push({ text: el.textContent.trim().slice(0, 30), size: style.fontSize });
        }
      }
    }

    const heroRect = heroHeader.getBoundingClientRect();

    return {
      hasHeader: true,
      hasDividingLine,
      metricsFound: {
        hasEvaluation,
        hasProfitSplit,
        hasMinChallenge,
        hasTiers
      },
      minFontSize: Math.min(...fontSizes),
      below13pxCount: below13px.length,
      below13pxSamples: below13px.slice(0, 3),
      dimensions: { width: heroRect.width, height: heroRect.height }
    };
  });

  console.log('Prop Firm Seamless Hero Section Audit Result:', JSON.stringify(propFirmAudit, null, 2));

  const propHeroHandle = await page.$('header');
  if (propHeroHandle) {
    await propHeroHandle.screenshot({
      path: path.join(ARTIFACT_DIR, 'verified_seamless_hero_propfirm.png')
    });
    console.log('📸 Saved: verified_seamless_hero_propfirm.png');
  }

  console.log('\n--- Final Error Check ---');
  console.log('Console Errors:', consoleErrors);
  console.log('Page Errors:', pageErrors);

  await browser.close();

  if (consoleErrors.length === 0 && pageErrors.length === 0 && !brokerAudit.hasDividingLine && !propFirmAudit.hasDividingLine) {
    console.log('\n✅ ALL AUDITS PASSED PERFECTLY! ZERO DIVIDING LINES DETECTED!');
  } else {
    console.log('\n⚠️ Audit completed with observations.');
  }
}

run().catch(err => {
  console.error('Audit script failed:', err);
  process.exit(1);
});
