import puppeteer from 'puppeteer-core';

async function test() {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,1100'],
    defaultViewport: { width: 1440, height: 1100 }
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/partners', { waitUntil: 'networkidle2' });
  await page.type('input', 'IC Markets');
  await new Promise(r => setTimeout(r, 800));
  await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.grid > div'));
    const icCard = cards.find(c => c.querySelector('h3')?.textContent?.trim() === 'IC Markets');
    if (icCard) {
      const btn = icCard.querySelector('button');
      if (btn) btn.click();
    }
  });
  await new Promise(r => setTimeout(r, 800));
  await page.screenshot({ path: 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/crm_ic_markets_exact_modal.png' });
  await browser.close();
  console.log('Saved exact IC Markets modal screenshot');
}
test();
