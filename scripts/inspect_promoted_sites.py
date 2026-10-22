import urllib.request
import re
import ssl
import json

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

def inspect_url(url, name):
    print(f'=== INSPECTING {name} ({url}) ===')
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, context=ctx, timeout=12) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            print(f'Length: {len(html)}')
            
            # Find all images, svgs, stylesheets, js
            imgs = re.findall(r'src=["\']([^"\']+\.(?:png|svg|webp|jpg|jpeg|ico))(?:\?[^"\']*)?["\']', html, re.I)
            print('Images found:', len(imgs))
            for img in imgs:
                if any(k in img.lower() for k in ['logo', 'icon', 'brand', 'nav', 'header', 'asset']):
                    print('  LOGO/ICON:', img)
            
            # Find all links
            links = re.findall(r'<link[^>]+href=["\']([^"\']+)["\'][^>]*>', html, re.I)
            for l in links:
                if any(k in l.lower() for k in ['icon', 'apple-touch', 'logo']):
                    print('  LINK ICON:', l)
            
            # Check for inline SVGs
            svgs = re.findall(r'(<svg[^>]*>.*?</svg>)', html, re.I | re.S)
            print('SVGs found:', len(svgs))
            for i, svg in enumerate(svgs):
                if any(k in svg.lower() for k in ['logo', 'brand', 'fill', 'path']):
                    print(f'  SVG {i} (len {len(svg)}): {svg[:100]}...')
            
            # Search JS bundles for logo URLs
            js_files = re.findall(r'src=["\']([^"\']+\.js(?:\?[^"\']*)?)["\']', html, re.I)
            for js in js_files[:3]:
                js_url = js if js.startswith('http') else url.rstrip('/') + '/' + js.lstrip('/')
                try:
                    js_req = urllib.request.Request(js_url, headers=headers)
                    with urllib.request.urlopen(js_req, context=ctx, timeout=8) as js_resp:
                        js_text = js_resp.read().decode('utf-8', errors='ignore')
                        found_logos = re.findall(r'["\']([^"\']*(?:logo|brand|icon)[^"\']*\.(?:png|svg|webp|jpg))["\']', js_text, re.I)
                        if found_logos:
                            print(f'  From JS ({js[:30]}):', list(set(found_logos))[:5])
                except Exception as e:
                    pass

    except Exception as e:
        print(f'Error inspecting {url}: {e}')

inspect_url('https://rs-fin.com', 'RS Finance')
inspect_url('https://axelprivatemarket.com', 'Axel Private Market')
