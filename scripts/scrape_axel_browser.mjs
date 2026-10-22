import puppeteer from 'puppeteer-core';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

async function checkAxel() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  try {
    console.log('Navigating to axelprivatemarket.com...');
    await page.goto('https://axelprivatemarket.com', { waitUntil: 'networkidle2', timeout: 25000 });
    
    const pageTitle = await page.title();
    console.log('Page Title:', pageTitle);
    
    // Find all images
    const images = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.map(img => ({
        src: img.src,
        alt: img.alt,
        width: img.naturalWidth,
        height: img.naturalHeight,
        classes: img.className
      }));
    });
    console.log('Images rendered:', images);

    // Find all SVGs
    const svgs = await page.evaluate(() => {
      const allSvg = Array.from(document.querySelectorAll('svg'));
      return allSvg.map(s => ({
        class: s.className.baseVal || s.className,
        parent: s.parentElement?.tagName,
        html: s.outerHTML.substring(0, 150)
      }));
    });
    console.log('SVGs rendered:', svgs);

    // Take screenshot of header/page
    await page.screenshot({ path: 'axel_rendered.png', fullPage: false });
    console.log('Saved axel_rendered.png');

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
}

checkAxel();
