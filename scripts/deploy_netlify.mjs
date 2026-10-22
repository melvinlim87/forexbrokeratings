import fs from 'fs';
import { spawn } from 'child_process';

const cfg = JSON.parse(fs.readFileSync('C:\\Users\\melvi\\AppData\\Roaming\\netlify\\Config\\config.json', 'utf8'));
const token = Object.values(cfg.users)[0]?.auth?.token;

if (!token) {
  console.error('No Netlify token found in config');
  process.exit(1);
}

const SITE_ID = 'd9f05205-574e-4b6d-9185-33fe8daf2af7'; // forexbrokeratings.netlify.app

console.log('🚀 Deploying out/ directory to Netlify site:', SITE_ID);

const child = spawn('npx.cmd', ['netlify-cli', 'deploy', '--dir=out', `--site=${SITE_ID}`, '--prod'], {
  env: { ...process.env, NETLIFY_AUTH_TOKEN: token },
  stdio: 'inherit'
});

child.on('close', code => {
  console.log(`Deployment process finished with exit code: ${code}`);
  if (code === 0) {
    console.log('🎉 Successfully deployed to: https://forexbrokeratings.netlify.app/preview-hero/brokers/admiral-markets/');
  }
});
