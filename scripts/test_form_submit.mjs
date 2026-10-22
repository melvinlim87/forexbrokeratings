import puppeteer from 'puppeteer-core';

async function testSubmit() {
  const browser = await puppeteer.launch({ 
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 
    headless: 'new' 
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1080 });
  await page.goto('http://localhost:3002/preview-hero/brokers/admiral-markets/', { waitUntil: 'networkidle2' });
  await page.evaluate(() => localStorage.removeItem('fx_trader_auth'));
  await page.reload({ waitUntil: 'networkidle2' });
  
  // Open modal
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const b = btns.find(x => x.innerText.includes('Sign Up for Free to Unlock'));
    if (b) b.click();
  });
  await new Promise(r => setTimeout(r, 600));

  // Type form fields
  await page.type('input[type="text"]', 'Melvin Lim');
  await page.type('input[type="email"]', 'melvin@forexbrokeratings.com');
  await page.type('input[type="password"]', 'secretpassword123');
  
  // Click submit
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 1200));

  const authStorage = await page.evaluate(() => localStorage.getItem('fx_trader_auth'));
  console.log('Stored auth data after form submit:', authStorage);

  const isModalOpen = await page.evaluate(() => !!document.querySelector('form'));
  console.log('Is modal open after submit:', isModalOpen);

  const isUnlockedOnPage = await page.evaluate(() => {
    const container = document.querySelector('.audit-report-container');
    return container ? container.innerText.includes('Unlocked (Melvin Lim)') : false;
  });
  console.log('Is Unlocked (Melvin Lim) visible in toolbar:', isUnlockedOnPage);

  await browser.close();
}

testSubmit().catch(console.error);
