import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const BASE_URL = 'http://localhost:5173';

async function auditLogos() {
  console.log('🚀 Running Chrome Visual Audit for Standardized Broker & Prop Firm Logos...');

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

  try {
    // 1. Navigate to Partners Directory
    console.log('Navigating to Partners Directory...');
    await page.goto(`${BASE_URL}/partners`, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise(r => setTimeout(r, 1500));

    // 2. Audit rendered logos on directory cards
    const logoMetrics = await page.evaluate(() => {
      const cards = document.querySelectorAll('.grid > div');
      const sampleCards = Array.from(cards).slice(0, 12);
      const details = sampleCards.map(c => {
        const title = c.querySelector('h3')?.textContent?.trim() || 'Unknown';
        const img = c.querySelector('img');
        const container = img ? img.parentElement : null;
        const rect = img ? img.getBoundingClientRect() : null;
        const contRect = container ? container.getBoundingClientRect() : null;
        return {
          title,
          hasImg: !!img,
          src: img ? img.src : null,
          naturalWidth: img ? img.naturalWidth : 0,
          naturalHeight: img ? img.naturalHeight : 0,
          renderedWidth: rect ? Math.round(rect.width) : 0,
          renderedHeight: rect ? Math.round(rect.height) : 0,
          containerWidth: contRect ? Math.round(contRect.width) : 0,
          containerHeight: contRect ? Math.round(contRect.height) : 0,
          objectFit: img ? window.getComputedStyle(img).objectFit : null
        };
      });
      return {
        totalCards: cards.length,
        sampleDetails: details
      };
    });

    console.log(`Audited ${logoMetrics.totalCards} cards. First 6 sample logos:`);
    console.table(logoMetrics.sampleDetails.slice(0, 6));

    // Capture screenshot of the directory cards with logos
    const cardsScreenshotPath = path.join(ARTIFACT_DIR, 'crm_standardized_logos_cards.png');
    await page.screenshot({ path: cardsScreenshotPath, fullPage: false });
    console.log(`Saved cards screenshot to ${cardsScreenshotPath}`);

    // 3. Test Filter Tab: "Top Prop Firms (31)"
    console.log('Switching to Top Prop Firms tab...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const propTab = buttons.find(b => b.textContent.includes('Top Prop Firms'));
      if (propTab) propTab.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    const propLogoMetrics = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.grid > div')).slice(0, 8);
      return cards.map(c => ({
        title: c.querySelector('h3')?.textContent?.trim(),
        imgSrc: c.querySelector('img')?.src,
        naturalSize: c.querySelector('img') ? `${c.querySelector('img').naturalWidth}x${c.querySelector('img').naturalHeight}` : 'none'
      }));
    });
    console.log('Sample Prop Firm Logos:');
    console.table(propLogoMetrics);

    const propScreenshotPath = path.join(ARTIFACT_DIR, 'crm_prop_firm_logos_view.png');
    await page.screenshot({ path: propScreenshotPath, fullPage: false });
    console.log(`Saved prop firms screenshot to ${propScreenshotPath}`);

    // 4. Open Modal for first item (Alpha Capital Group or FundingPips)
    console.log('Opening Details Modal to check large logo...');
    await page.evaluate(() => {
      const detailBtn = document.querySelector('.grid > div button');
      if (detailBtn) detailBtn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    const modalLogoMetrics = await page.evaluate(() => {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return null;
      const title = modal.querySelector('h2')?.textContent?.trim();
      const img = modal.querySelector('.flex.items-center.gap-4 img');
      const cont = img ? img.parentElement : null;
      const rect = img ? img.getBoundingClientRect() : null;
      const contRect = cont ? cont.getBoundingClientRect() : null;
      return {
        title,
        src: img ? img.src : null,
        naturalWidth: img ? img.naturalWidth : 0,
        naturalHeight: img ? img.naturalHeight : 0,
        renderedWidth: rect ? Math.round(rect.width) : 0,
        renderedHeight: rect ? Math.round(rect.height) : 0,
        containerWidth: contRect ? Math.round(contRect.width) : 0,
        containerHeight: contRect ? Math.round(contRect.height) : 0,
      };
    });
    console.log('Modal Header Logo Metrics:', modalLogoMetrics);

    const modalScreenshotPath = path.join(ARTIFACT_DIR, 'crm_standardized_logo_modal.png');
    await page.screenshot({ path: modalScreenshotPath, fullPage: false });
    console.log(`Saved modal logo screenshot to ${modalScreenshotPath}`);

    console.log('\n--- Final Logo Audit Summary ---');
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    console.log(`Total Page Errors: ${pageErrors.length}`);
    if (consoleErrors.length > 0) console.log(consoleErrors);
    if (pageErrors.length > 0) console.log(pageErrors);

    await browser.close();
    console.log('✅ Chrome Visual Audit for Logos Completed Successfully!');
  } catch (err) {
    console.error('Audit Error:', err);
    await browser.close();
    process.exit(1);
  }
}

auditLogos();
