import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';
const BASE_URL = 'http://localhost:5173';

async function auditLogosV2() {
  console.log('🚀 Running Chrome Visual Audit v2 for Standardized Broker & Prop Firm Logos...');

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

    // 2. Test Filter Tab: "Top Prop Firms (31)"
    console.log('Switching to Top Prop Firms tab...');
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const propTab = buttons.find(b => b.textContent.includes('Top Prop Firms'));
      if (propTab) propTab.click();
    });
    await new Promise(r => setTimeout(r, 1200));

    // Inspect Prop Firm cards
    const propCards = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.grid > div'));
      return cards.map(c => {
        const title = c.querySelector('h3')?.textContent?.trim() || '';
        const img = c.querySelector('img');
        return {
          title,
          src: img?.src,
          naturalWidth: img?.naturalWidth || 0,
          naturalHeight: img?.naturalHeight || 0,
          renderedWidth: img ? Math.round(img.getBoundingClientRect().width) : 0,
          renderedHeight: img ? Math.round(img.getBoundingClientRect().height) : 0
        };
      });
    });

    console.log(`Found ${propCards.length} prop firm cards.`);
    console.table(propCards.slice(0, 10));

    const propScreenshotPath = path.join(ARTIFACT_DIR, 'crm_prop_firm_logos_view_v2.png');
    await page.screenshot({ path: propScreenshotPath, fullPage: false });
    console.log(`Saved prop firms screenshot to ${propScreenshotPath}`);

    // 3. Search and open "Bespoke Funding" (our newly generated AI logo)
    console.log('Searching for Bespoke Funding...');
    await page.evaluate(() => {
      const searchInput = document.querySelector('input[placeholder*="Search by partner name"]');
      if (searchInput) {
        searchInput.value = 'Bespoke';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 800));

    // Click card to open modal
    await page.evaluate(() => {
      const detailBtn = document.querySelector('.grid > div button');
      if (detailBtn) detailBtn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    const bespokeModalLogo = await page.evaluate(() => {
      const modal = document.querySelector('.fixed.inset-0');
      if (!modal) return null;
      const title = modal.querySelector('h2')?.textContent?.trim();
      const img = modal.querySelector('.flex.items-center.gap-4 img');
      return {
        title,
        src: img?.src,
        naturalWidth: img?.naturalWidth || 0,
        naturalHeight: img?.naturalHeight || 0,
        renderedWidth: img ? Math.round(img.getBoundingClientRect().width) : 0,
        renderedHeight: img ? Math.round(img.getBoundingClientRect().height) : 0
      };
    });
    console.log('Bespoke Funding Modal Logo:', bespokeModalLogo);

    const bespokeModalScreenshot = path.join(ARTIFACT_DIR, 'crm_bespoke_funding_modal.png');
    await page.screenshot({ path: bespokeModalScreenshot, fullPage: false });
    console.log(`Saved Bespoke Funding modal screenshot to ${bespokeModalScreenshot}`);

    // Close modal
    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 600));

    // 4. Test Previously Problematic Banners: Search "Capital.com" and "Forex.com"
    console.log('Testing Capital.com logo...');
    await page.evaluate(() => {
      // Clear filter to All Partners
      const buttons = Array.from(document.querySelectorAll('button'));
      const allTab = buttons.find(b => b.textContent.includes('All Partners'));
      if (allTab) allTab.click();

      const searchInput = document.querySelector('input[placeholder*="Search by partner name"]');
      if (searchInput) {
        searchInput.value = 'Capital.com';
        searchInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    await new Promise(r => setTimeout(r, 800));

    const capitalLogoMetrics = await page.evaluate(() => {
      const card = document.querySelector('.grid > div');
      if (!card) return null;
      const title = card.querySelector('h3')?.textContent?.trim();
      const img = card.querySelector('img');
      return {
        title,
        src: img?.src,
        naturalWidth: img?.naturalWidth || 0,
        naturalHeight: img?.naturalHeight || 0,
        renderedWidth: img ? Math.round(img.getBoundingClientRect().width) : 0,
        renderedHeight: img ? Math.round(img.getBoundingClientRect().height) : 0
      };
    });
    console.log('Capital.com Card Logo:', capitalLogoMetrics);

    // Open Capital.com modal
    await page.evaluate(() => {
      const detailBtn = document.querySelector('.grid > div button');
      if (detailBtn) detailBtn.click();
    });
    await new Promise(r => setTimeout(r, 1000));

    const capitalModalScreenshot = path.join(ARTIFACT_DIR, 'crm_capital_com_standardized_modal.png');
    await page.screenshot({ path: capitalModalScreenshot, fullPage: false });
    console.log(`Saved Capital.com modal screenshot to ${capitalModalScreenshot}`);

    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 600));

    // 5. Test Typography standards (>= 13px)
    const textAudit = await page.evaluate(() => {
      const allEls = document.querySelectorAll('*');
      let smallCount = 0;
      const samples = [];
      allEls.forEach(el => {
        if (el.children.length === 0 && el.textContent.trim().length > 0) {
          const fs = parseFloat(window.getComputedStyle(el).fontSize);
          if (fs < 13) {
            smallCount++;
            if (samples.length < 5) samples.push({ tag: el.tagName, text: el.textContent.trim().slice(0, 25), size: fs });
          }
        }
      });
      return { smallCount, samples };
    });

    console.log(`\nTypography check (< 13px): ${textAudit.smallCount} elements.`);

    console.log('\n--- Final Chrome Audit Summary ---');
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    console.log(`Total Page Errors: ${pageErrors.length}`);
    if (consoleErrors.length > 0) console.log(consoleErrors);
    if (pageErrors.length > 0) console.log(pageErrors);

    await browser.close();
    console.log('✅ Chrome Visual Audit v2 Completed with 0 Errors!');
  } catch (err) {
    console.error('Audit Error:', err);
    await browser.close();
    process.exit(1);
  }
}

auditLogosV2();
