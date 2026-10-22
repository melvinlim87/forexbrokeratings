import fs from 'fs';
import https from 'https';

const cfg = JSON.parse(fs.readFileSync('C:\\Users\\melvi\\AppData\\Roaming\\netlify\\Config\\config.json', 'utf8'));
const user = Object.values(cfg.users)[0];
const token = user?.auth?.token;
const siteId = 'd9f05205-574e-4b6d-9185-33fe8daf2af7';

const zipPath = 'out.zip';
const buffer = fs.readFileSync(zipPath);

console.log(`Uploading ${zipPath} (${(buffer.length / (1024 * 1024)).toFixed(2)} MB) to Netlify...`);

const options = {
  hostname: 'api.netlify.com',
  path: `/api/v1/sites/${siteId}/deploys`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/zip',
    'Content-Length': buffer.length,
    'Authorization': `Bearer ${token}`
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', async () => {
    console.log(`Deploy response status: ${res.statusCode} ${res.statusMessage}`);
    try {
      const data = JSON.parse(body);
      console.log('Deploy ID:   ', data.id);
      console.log('Deploy State:', data.state);
      console.log('Deploy URL:  ', data.deploy_url);
      
      // Poll for completion
      console.log('Waiting for deploy ready state...');
      for (let i = 0; i < 30; i++) {
        await new Promise(r => setTimeout(r, 4000));
        const statusData = await new Promise((resolve) => {
          https.get(`https://api.netlify.com/api/v1/deploys/${data.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          }, (sRes) => {
            let sBody = '';
            sRes.on('data', c => sBody += c);
            sRes.on('end', () => resolve(JSON.parse(sBody)));
          });
        });
        console.log(`Poll ${i + 1}: state = ${statusData.state}`);
        if (statusData.state === 'ready') {
          console.log('🎉 DEPLOY COMPLETE AND LIVE!');
          process.exit(0);
        }
      }
    } catch (e) {
      console.error('Failed to parse response body:', body.slice(0, 500));
    }
  });
});

req.on('error', (err) => {
  console.error('Deploy request error:', err);
});

req.end(buffer);
