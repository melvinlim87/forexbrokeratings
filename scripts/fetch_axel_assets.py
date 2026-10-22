import urllib.request
import re
import ssl

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE
headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

for path in ['/assets/img/favicon.png', '/assets/index-CDuTSiS0.js', '/assets/index-otZvkkgX.css']:
    url = 'https://axelprivatemarket.com' + path
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            data = resp.read()
            print(f'=== {path} === status: {resp.status}, size: {len(data)}')
            if path.endswith('.png'):
                with open('axel_favicon.png', 'wb') as f:
                    f.write(data)
                print('Saved axel_favicon.png')
            elif path.endswith('.js') or path.endswith('.css'):
                text = data.decode('utf-8', errors='ignore')
                img_refs = set(re.findall(r'["\'](/assets/[^"\']+\.(?:png|svg|webp|jpg))["\']', text, re.I))
                img_refs.update(re.findall(r'url\(["\']?([^)"\']+\.(?:png|svg|webp|jpg))["\']?\)', text, re.I))
                print('Image references found:')
                for img in sorted(img_refs):
                    if any(k in img.lower() for k in ['logo', 'icon', 'brand', 'fav', 'header']):
                        print(' ', img)
    except Exception as e:
        print(f'Error fetching {url}: {e}')
