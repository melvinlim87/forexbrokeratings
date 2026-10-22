const fs = require('fs');
const cp = require('child_process');

const html = `<!DOCTYPE html>
<html>
<head>
<style>
  body { background: #070913; color: white; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
  .card { background: #0b0e1b; border: 1px solid #1e293b; padding: 20px; border-radius: 16px; text-align: center; }
  .label { margin-top: 10px; font-size: 14px; font-weight: 600; }
  
  /* Current bad styling */
  .current-box {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg, rgba(244,114,182,0.2) 0%, rgba(244,114,182,0.07) 100%);
    border: 1px solid rgba(244,114,182,0.33);
    padding: 6px; margin: 0 auto;
  }
  .current-box-activ {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg, rgba(234,179,8,0.2) 0%, rgba(234,179,8,0.07) 100%);
    border: 1px solid rgba(234,179,8,0.33);
    padding: 6px; margin: 0 auto;
  }
  
  /* New high contrast white badge */
  .new-white-box {
    width: 48px; height: 48px; border-radius: 12px;
    background: #ffffff;
    border: 1px solid rgba(255,255,255,0.85);
    box-shadow: 0 4px 14px rgba(0,0,0,0.35);
    padding: 3px; margin: 0 auto;
    display: flex; align-items: center; justify-content: center;
  }

  img { width: 100%; height: 100%; object-fit: contain; }
</style>
</head>
<body>
  <h2>ActivTrades Logo Comparison</h2>
  <div class="grid">
    <div class="card">
      <div class="new-white-box" style="width:80px;height:80px;"><img src="file:///C:/OpenclawAISE/Forex Brokers/forexbrokeratings/public/logos/activtrades.png"></div>
      <div class="label">Current public/logos/activtrades.png</div>
    </div>
    <div class="card">
      <div class="new-white-box" style="width:80px;height:80px;"><img src="file:///C:/OpenclawAISE/products/broker-reviews/broker-logos/ActivTrades ACT.png"></div>
      <div class="label">broker-logos/ActivTrades ACT.png</div>
    </div>
    <div class="card">
      <div class="new-white-box" style="width:80px;height:80px;"><img src="file:///C:/OpenclawAISE/products/broker-reviews/broker-logos/activtrades-act.png"></div>
      <div class="label">broker-logos/activtrades-act.png</div>
    </div>
  </div>
</body>
</html>`;

const outHtml = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/scratch/test_badge.html';
const outPng = 'C:/Users/melvi/.gemini/antigravity-ide/brain/c739a92f-06c8-464c-9b57-b0bd90f55197/scratch/test_badge.png';
fs.writeFileSync(outHtml, html);

const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
cp.execSync(`"${chrome}" --headless --disable-gpu --screenshot="${outPng}" --window-size=1200,800 "file:///${outHtml}"`);
console.log('Screenshot saved to:', outPng);
