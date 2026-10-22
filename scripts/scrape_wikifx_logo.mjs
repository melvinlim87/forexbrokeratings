import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function getWikiFxLogo() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  try {
    console.log('Navigating to WikiFX RS Finance / Rich Smart page...');
    await page.goto('https://www.wikifx.com/en/dealer/9621577938.html', { waitUntil: 'domcontentloaded', timeout: 20000 });
    
    const logoData = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter(i => i.src.includes('upload') || i.src.includes('dealer') || i.src.includes('logo') || i.className.includes('logo')).map(i => ({
        src: i.src,
        alt: i.alt,
        w: i.naturalWidth,
        h: i.naturalHeight,
        cls: i.className
      }));
    });
    console.log('WikiFX images:', logoData);

    if (logoData.length > 0) {
      const primary = logoData.find(l => l.alt?.toLowerCase().includes('rich') || l.alt?.toLowerCase().includes('rs') || l.cls?.includes('logo')) || logoData[0];
      console.log('Primary logo candidate:', primary);
    }
    
    await page.screenshot({ path: 'wikifx_rs.png' });
    console.log('Saved wikifx_rs.png');

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
}

getWikiFxLogo();
