import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACTS_DIR = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197';

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2', timeout: 30000 });

  // Switch to Promoted tab
  const buttons = await page.$$('button');
  for (const b of buttons) {
    const text = await page.evaluate(el => el.textContent, b);
    if (text && text.includes('Promoted Choice')) {
      await b.click();
      break;
    }
  }
  await new Promise(r => setTimeout(r, 1000));

  // Open BAB Markets modal
  await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.group'));
    for (const card of cards) {
      if (card.textContent.includes('BAB Markets')) {
        const btn = Array.from(card.querySelectorAll('button')).find(b => b.textContent.includes('Full Audit Details'));
        if (btn) btn.click();
        break;
      }
    }
  });

  await new Promise(r => setTimeout(r, 1200));

  // Scroll modal container down to promotions & affiliate section
  await page.evaluate(() => {
    const modalContainers = Array.from(document.querySelectorAll('*')).filter(el => {
      return el.className && typeof el.className === 'string' && el.className.includes('overflow-y-auto');
    });
    console.log('Found modal containers:', modalContainers.length);
    modalContainers.forEach(c => {
      c.scrollTop = 900;
    });
  });

  await new Promise(r => setTimeout(r, 1000));
  await page.screenshot({
    path: path.join(ARTIFACTS_DIR, 'crm_promoted_modal_affiliate_details.png'),
    fullPage: false
  });
  console.log('Saved crm_promoted_modal_affiliate_details.png');

  await browser.close();
}

main().catch(console.error);
