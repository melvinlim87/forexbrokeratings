import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\melvi\\.gemini\\antigravity-ide\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197';

async function run() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1200'],
    defaultViewport: { width: 1440, height: 1200 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:3002/preview-hero/brokers/admiral-markets/', { waitUntil: 'networkidle2' });
  
  // 1. Click Trustpilot
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.textContent && x.textContent.includes('Trustpilot'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const elBroker = await page.$('#community-reviews');
  if (elBroker) {
    await elBroker.screenshot({ path: `${ARTIFACT_DIR}\\full_reviews_panel_trustpilot.png` });
    console.log('Broker Trustpilot full panel screenshot saved!');
  }

  // 2. Click Reddit
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.textContent && x.textContent.includes('Reddit'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  if (elBroker) {
    await elBroker.screenshot({ path: `${ARTIFACT_DIR}\\full_reviews_panel_reddit.png` });
    console.log('Broker Reddit full panel screenshot saved!');
  }

  // 3. Prop Firm: Funding Pips
  await page.goto('http://localhost:3002/preview-hero/firms/fundingpips/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.textContent && x.textContent.includes('Trustpilot'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 800));

  const elProp = await page.$('#reviews');
  if (elProp) {
    await elProp.screenshot({ path: `${ARTIFACT_DIR}\\full_propfirm_reviews_panel.png` });
    console.log('Prop firm full panel screenshot saved!');
  }

  await browser.close();
}

run().catch(console.error);
