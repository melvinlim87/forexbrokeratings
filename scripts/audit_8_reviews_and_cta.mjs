import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const TARGET_BROKER_URL = 'http://localhost:3002/preview-hero/brokers/admiral-markets/';
const TARGET_PROP_FIRM_URL = 'http://localhost:3002/preview-hero/firms/fundingpips/';

async function run() {
  console.log('🚀 Starting Precision Chrome Visual Audit for 8 Reviews & Hyperlinked Buttons...');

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
  console.log(`\n--- Auditing Broker: ${TARGET_BROKER_URL} ---`);
  await page.goto(TARGET_BROKER_URL, { waitUntil: 'networkidle2', timeout: 35000 });
  await new Promise(r => setTimeout(r, 1500));

  // ── AUDIT TRUSTPILOT ──
  console.log('\nTesting Trustpilot 8 Reviews & CTA...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const tpBtn = buttons.find(b => b.textContent && b.textContent.includes('Trustpilot'));
    if (tpBtn) tpBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  // Count review cards in the quotes grid specifically
  const tpData = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return null;
    const quotesContainer = sec.querySelector('.grid.gap-3\\.5.md\\:grid-cols-2');
    const quoteCards = quotesContainer ? quotesContainer.children.length : 0;
    const cta = Array.from(sec.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Reviews on Trustpilot')
    );
    return {
      quoteCardsCount: quoteCards,
      ctaText: cta ? cta.textContent?.trim() : '',
      ctaHref: cta ? cta.getAttribute('href') : '',
      ctaTarget: cta ? cta.getAttribute('target') : '',
    };
  });
  console.log('Trustpilot Data:', tpData);

  // Scroll down to show the quotes and bottom CTA button
  await page.evaluate(() => {
    const cta = Array.from(document.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Reviews on Trustpilot')
    );
    if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathTrustpilot = path.join(ARTIFACT_DIR, 'audit_trustpilot_bottom_cta.png');
  await page.screenshot({ path: ssPathTrustpilot, fullPage: false });
  console.log('Saved screenshot:', ssPathTrustpilot);

  // ── AUDIT REDDIT ──
  console.log('\nTesting Reddit 8 Reviews & CTA...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const redditBtn = buttons.find(b => b.textContent && b.textContent.includes('Reddit'));
    if (redditBtn) redditBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  const redditData = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return null;
    const quotesContainer = sec.querySelector('.grid.gap-3\\.5.md\\:grid-cols-2');
    const quoteCards = quotesContainer ? quotesContainer.children.length : 0;
    const cta = Array.from(sec.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Discussions on Reddit')
    );
    return {
      quoteCardsCount: quoteCards,
      ctaText: cta ? cta.textContent?.trim() : '',
      ctaHref: cta ? cta.getAttribute('href') : '',
    };
  });
  console.log('Reddit Data:', redditData);

  await page.evaluate(() => {
    const cta = Array.from(document.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Discussions on Reddit')
    );
    if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathReddit = path.join(ARTIFACT_DIR, 'audit_reddit_bottom_cta.png');
  await page.screenshot({ path: ssPathReddit, fullPage: false });
  console.log('Saved screenshot:', ssPathReddit);

  // ── AUDIT FOREX PEACE ARMY ──
  console.log('\nTesting Forex Peace Army 8 Reviews & CTA...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const fpaBtn = buttons.find(b => b.textContent && (b.textContent.includes('Forex Peace') || b.textContent.includes('FPA')));
    if (fpaBtn) fpaBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  const fpaData = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return null;
    const quotesContainer = sec.querySelector('.grid.gap-3\\.5.md\\:grid-cols-2');
    const quoteCards = quotesContainer ? quotesContainer.children.length : 0;
    const cta = Array.from(sec.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Forex Peace Army') && a.textContent.includes('Click Here')
    );
    return {
      quoteCardsCount: quoteCards,
      ctaText: cta ? cta.textContent?.trim() : '',
      ctaHref: cta ? cta.getAttribute('href') : '',
    };
  });
  console.log('FPA Data:', fpaData);

  await page.evaluate(() => {
    const cta = Array.from(document.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Forex Peace Army') && a.textContent.includes('Click Here')
    );
    if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathFPA = path.join(ARTIFACT_DIR, 'audit_fpa_bottom_cta.png');
  await page.screenshot({ path: ssPathFPA, fullPage: false });
  console.log('Saved screenshot:', ssPathFPA);

  // ── AUDIT FXEMPIRE ──
  console.log('\nTesting FXEmpire 8 Reviews & CTA...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const fxBtn = buttons.find(b => b.textContent && (b.textContent.includes('FXEmpire') || b.textContent.includes('Empire')));
    if (fxBtn) fxBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  const fxData = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews');
    if (!sec) return null;
    const quotesContainer = sec.querySelector('.grid.gap-3\\.5.md\\:grid-cols-2');
    const quoteCards = quotesContainer ? quotesContainer.children.length : 0;
    const cta = Array.from(sec.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('FXEmpire') && a.textContent.includes('Click Here')
    );
    return {
      quoteCardsCount: quoteCards,
      ctaText: cta ? cta.textContent?.trim() : '',
      ctaHref: cta ? cta.getAttribute('href') : '',
    };
  });
  console.log('FXEmpire Data:', fxData);

  await page.evaluate(() => {
    const cta = Array.from(document.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('FXEmpire') && a.textContent.includes('Click Here')
    );
    if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathFXEmpire = path.join(ARTIFACT_DIR, 'audit_fxempire_bottom_cta.png');
  await page.screenshot({ path: ssPathFXEmpire, fullPage: false });
  console.log('Saved screenshot:', ssPathFXEmpire);

  // ── AUDIT ALL PLATFORMS ──
  console.log('\nTesting All Platforms Portal Section...');
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const allBtn = buttons.find(b => b.textContent && b.textContent.includes('All Platforms'));
    if (allBtn) allBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  await page.evaluate(() => {
    const portalSec = Array.from(document.querySelectorAll('div')).find(d =>
      d.textContent && d.textContent.includes('Explore All Official External Review Portals')
    );
    if (portalSec) portalSec.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathAllPortal = path.join(ARTIFACT_DIR, 'audit_all_platforms_bottom_portals.png');
  await page.screenshot({ path: ssPathAllPortal, fullPage: false });
  console.log('Saved screenshot:', ssPathAllPortal);

  // ═══════════════════════════════════════════════════════════════════
  // 2. PROP FIRM AUDIT (Funding Pips)
  // ═══════════════════════════════════════════════════════════════════
  console.log(`\n--- Auditing Prop Firm: ${TARGET_PROP_FIRM_URL} ---`);
  await page.goto(TARGET_PROP_FIRM_URL, { waitUntil: 'networkidle2', timeout: 35000 });
  await new Promise(r => setTimeout(r, 1500));

  const propSecFound = await page.evaluate(() => {
    const el = document.getElementById('community-reviews') || document.getElementById('reviews');
    if (el) {
      el.scrollIntoView({ behavior: 'instant', block: 'start' });
      return true;
    }
    return false;
  });
  console.log('Prop Firm Reviews Section Found:', propSecFound);

  // Click Trustpilot on Prop Firm
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const tpBtn = buttons.find(b => b.textContent && b.textContent.includes('Trustpilot'));
    if (tpBtn) tpBtn.click();
  });
  await new Promise(r => setTimeout(r, 1000));

  const propFirmData = await page.evaluate(() => {
    const sec = document.getElementById('community-reviews') || document.getElementById('reviews');
    if (!sec) return null;
    const quotesContainer = sec.querySelector('.grid.gap-3\\.5.md\\:grid-cols-2');
    const quoteCards = quotesContainer ? quotesContainer.children.length : 0;
    const cta = Array.from(sec.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Reviews on Trustpilot')
    );
    return {
      quoteCardsCount: quoteCards,
      ctaText: cta ? cta.textContent?.trim() : '',
      ctaHref: cta ? cta.getAttribute('href') : '',
    };
  });
  console.log('Prop Firm Data (Funding Pips):', propFirmData);

  await page.evaluate(() => {
    const cta = Array.from(document.querySelectorAll('a')).find(a =>
      a.textContent && a.textContent.includes('Click Here for More Reviews on Trustpilot')
    );
    if (cta) cta.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await new Promise(r => setTimeout(r, 600));

  const ssPathPropFirm = path.join(ARTIFACT_DIR, 'audit_prop_firm_fundingpips_8_reviews_cta.png');
  await page.screenshot({ path: ssPathPropFirm, fullPage: false });
  console.log('Saved Prop Firm screenshot:', ssPathPropFirm);

  await browser.close();

  console.log('\n════════════════ VERIFICATION SUMMARY ════════════════');
  console.log(`Console Errors: ${consoleErrors.length}`);
  if (consoleErrors.length > 0) console.log(consoleErrors);
  console.log(`Page Errors: ${pageErrors.length}`);
  if (pageErrors.length > 0) console.log(pageErrors);
  console.log('Audit completed successfully.');
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
