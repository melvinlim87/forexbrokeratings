import fs from 'fs';

async function deployZip() {
  const cfg = JSON.parse(fs.readFileSync('C:\\Users\\melvi\\AppData\\Roaming\\netlify\\Config\\config.json', 'utf8'));
  const user = Object.values(cfg.users)[0];
  const token = user?.auth?.token;

  if (!token) {
    console.error('No Netlify token found in config');
    process.exit(1);
  }

  const siteId = 'd9f05205-574e-4b6d-9185-33fe8daf2af7'; // forexbrokeratings.netlify.app
  const zipPath = 'out.zip';
  const zipBuffer = fs.readFileSync(zipPath);

  console.log(`📦 Uploading ${zipPath} (${(zipBuffer.length / (1024 * 1024)).toFixed(2)} MB) to Netlify site ${siteId}...`);

  const response = await fetch(`https://api.netlify.com/api/v1/sites/${siteId}/deploys`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/zip',
      'Authorization': `Bearer ${token}`
    },
    body: zipBuffer
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`❌ Netlify deploy failed: ${response.status} ${response.statusText}\n${errorText}`);
    process.exit(1);
  }

  const deployData = await response.json();
  console.log('✅ Deploy initiated successfully!');
  console.log('  Deploy ID:    ', deployData.id);
  console.log('  State:        ', deployData.state);
  console.log('  Deploy URL:   ', deployData.deploy_url);
  console.log('  Site URL:     ', deployData.url);
  console.log('  Live Review:  ', `${deployData.url}/preview-hero/brokers/admiral-markets/`);

  // Poll for ready state
  console.log('⏳ Waiting for deploy to become ready...');
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 3000));
    const statusRes = await fetch(`https://api.netlify.com/api/v1/deploys/${deployData.id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (statusRes.ok) {
      const statusData = await statusRes.json();
      console.log(`  Current State: ${statusData.state}`);
      if (statusData.state === 'ready') {
        console.log('🎉 DEPLOYMENT LIVE!');
        console.log('🌐 Live Production URL: https://forexbrokeratings.netlify.app/preview-hero/brokers/admiral-markets/');
        break;
      }
    }
  }
}

deployZip().catch(console.error);
