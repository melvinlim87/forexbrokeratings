import puppeteer from 'puppeteer-core';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function searchWikiFx() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1280,900']
  });

  const page = await browser.newPage();
  try {
    console.log('Navigating to WikiFX search...');
    await page.goto('https://www.wikifx.com/en/search.html', { waitUntil: 'networkidle2', timeout: 20000 });
    
    // Type in search
    const input = await page.$('input[placeholder*="Find"]');
    if (input) {
      await input.type('RS Finance');
      await page.keyboard.press('Enter');
      await new Promise(r => setTimeout(r, 4000));
      
      await page.screenshot({ path: 'wikifx_search_results.png' });
      console.log('Saved wikifx_search_results.png');
      
      const links = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('a'));
        return items.filter(a => a.href.includes('/dealer/')).map(a => ({
          href: a.href,
          text: a.innerText,
          img: a.querySelector('img')?.src
        }));
      });
      console.log('Dealer links:', links);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
}

searchWikiFx();
