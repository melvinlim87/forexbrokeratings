import puppeteer from 'puppeteer-core';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function check() {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' });
  const page = await browser.newPage();
  await page.goto('http://localhost:3002/preview-hero/', { waitUntil: 'networkidle2' });
  console.log('1. Home URL:', page.url());

  // Click ONLY the calculator's mode toggle button inside #calculator
  const calc = await page.$('#calculator');
  if (calc) {
    const btn = await calc.$('button:nth-of-type(2)'); // Prop firm tab
    console.log('Found calc mode button');
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('#calculator button')).find(el => el.textContent.trim() === 'Prop Firm');
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 1000));
    console.log('2. After clicking Prop Firm tab:', page.url());
  }

  // Scroll down to Top Rebate Rates and Top Prop Firms
  await page.evaluate(() => window.scrollBy(0, 800));
  await new Promise(r => setTimeout(r, 1000));
  console.log('3. After scroll URL:', page.url());

  await page.screenshot({ path: 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/top_rebate_rates_scrolled.png' });
  console.log('Captured top_rebate_rates_scrolled.png');

  await page.evaluate(() => window.scrollBy(0, 650));
  await new Promise(r => setTimeout(r, 1000));
  console.log('4. After 2nd scroll URL:', page.url());

  await page.screenshot({ path: 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/top_prop_firms_scrolled.png' });
  console.log('Captured top_prop_firms_scrolled.png');

  await browser.close();
}
check();
