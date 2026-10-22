import urllib.request
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
url = 'https://trustfinance.com/companies/rich-smart'
try:
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
        html = resp.read().decode('utf-8', errors='ignore')
        print('TrustFinance page length:', len(html))
        imgs = re.findall(r'https://[^\s"\'<>]+\.(?:png|jpg|webp)', html)
        for img in set(imgs):
            if any(k in img.lower() for k in ['company', 'logo', 'brand', 'rich', 'upload']):
                print('Logo candidate:', img)
except Exception as e:
    print('Error:', e)
