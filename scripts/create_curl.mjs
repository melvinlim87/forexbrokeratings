import fs from 'fs';

const config = JSON.parse(fs.readFileSync('C:/Users/melvi/AppData/Roaming/netlify/Config/config.json', 'utf8'));
const token = config.users[Object.keys(config.users)[0]].auth.token;
const siteId = 'd9f05205-574e-4b6d-9185-33fe8daf2af7';

const cmd = `curl.exe -X POST -H "Content-Type: application/zip" -H "Authorization: Bearer ${token}" --data-binary "@out.zip" "https://api.netlify.com/api/v1/sites/${siteId}/deploys" > deploy_resp.json`;
fs.writeFileSync('scripts/run_curl.bat', '@echo off\r\n' + cmd + '\r\n');
console.log('Created scripts/run_curl.bat');
