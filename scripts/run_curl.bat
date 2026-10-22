@echo off
curl.exe -X POST -H "Content-Type: application/zip" -H "Authorization: Bearer nfc_Es948RZatgTAP2MMR4uaGp9m4nZvXKMgdc4b" --data-binary "@out.zip" "https://api.netlify.com/api/v1/sites/d9f05205-574e-4b6d-9185-33fe8daf2af7/deploys" > deploy_resp.json
