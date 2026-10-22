import fs from 'fs';
import https from 'https';

const config = JSON.parse(fs.readFileSync('C:/Users/melvi/AppData/Roaming/netlify/Config/config.json', 'utf8'));
const token = config.users[Object.keys(config.users)[0]].auth.token;

async function checkDeploy() {
  if (!fs.existsSync('deploy_resp.json')) {
    console.log('deploy_resp.json does not exist yet.');
    return;
  }

  const respText = fs.readFileSync('deploy_resp.json', 'utf8').trim();
  if (!respText.startsWith('{')) {
    console.log('deploy_resp.json does not have valid JSON yet:', respText.slice(0, 100));
    return;
  }

  const deploy = JSON.parse(respText);
  console.log('Deploy ID:   ', deploy.id);
  console.log('Deploy State:', deploy.state);

  for (let i = 0; i < 40; i++) {
    const statusData = await new Promise((resolve) => {
      https.get(`https://api.netlify.com/api/v1/deploys/${deploy.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      }, (res) => {
        let body = '';
        res.on('data', c => body += c);
        res.on('end', () => {
          try {
            resolve(JSON.parse(body));
          } catch {
            resolve({ state: 'unknown' });
          }
        });
      });
    });

    console.log(`Poll ${i + 1}: state = ${statusData.state}`);
    if (statusData.state === 'ready') {
      console.log('🎉 NETLIFY DEPLOY READY & LIVE!');
      process.exit(0);
    }
    await new Promise(r => setTimeout(r, 4000));
  }
}

checkDeploy();
