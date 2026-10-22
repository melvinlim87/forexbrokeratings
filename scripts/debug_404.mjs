import puppeteer from 'puppeteer-core';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function testInteract() {
  const browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: 'new' });
  const page = await browser.newPage();
  page.on('response', res => {
    if (res.status() >= 400) console.log('HTTP', res.status(), res.url());
  });
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('Console error:', msg.text());
  });

  await page.goto('http://localhost:3002/preview-hero/', { waitUntil: 'networkidle2' });
  
  // Click picker
  const btn = await page.$('button[aria-haspopup="listbox"]');
  if (btn) await btn.click();
  await new Promise(r => setTimeout(r, 500));
  
  // Type each search term
  const input = await page.$('input[placeholder*="Search"]');
  if (input) {
    await input.type('ActivTrades');
    await new Promise(r => setTimeout(r, 500));
  }

  await browser.close();
}
testInteract();
