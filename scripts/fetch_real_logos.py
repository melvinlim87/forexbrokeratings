import urllib.request
import re

def check_site(url, name):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, timeout=12) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            print(f'=== {name} ({url}) ===')
            imgs = re.findall(r'src=["\']([^"\']+\.(?:png|svg|webp|jpg))["\']', html, re.I)
            for img in set(imgs):
                if any(k in img.lower() for k in ['logo', 'icon', 'brand', 'header']):
                    print('LOGO IMG:', img)
            favs = re.findall(r'<link[^>]+(?:icon|shortcut)[^>]+href=["\']([^"\']+)["\']', html, re.I)
            for fav in favs:
                print('FAV:', fav)
            # Check for inline svg
            svg_logos = re.findall(r'<svg[^>]+class=["\'][^"\']*logo[^"\']*["\'][^>]*>', html, re.I)
            if svg_logos:
                print('SVG LOGO TAGS:', svg_logos)
    except Exception as e:
        print(f'{name} error: {e}')

check_site('https://rs-fin.com', 'RS Finance')
check_site('https://axelprivatemarket.com', 'Axel Private Market')
