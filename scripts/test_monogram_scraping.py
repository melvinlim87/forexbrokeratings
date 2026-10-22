import urllib.request
from PIL import Image
import io
import os
import json
import re

logos_dir = r'C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos'
rich_dir = r'C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\brokers-rich'

monogram_files = [f for f in os.listdir(logos_dir) if os.path.getsize(os.path.join(logos_dir, f)) == 5688]
print(f"Total monogram files to test: {len(monogram_files)}")

headers = {'User-Agent': 'Mozilla/5.0'}

found_icons = 0
not_found = []

for idx, fname in enumerate(monogram_files[:30]):
    slug = fname.replace('.png', '')
    domain = None
    
    # Check if rich json has domain
    rich_path = os.path.join(rich_dir, f"{slug}.json")
    if os.path.exists(rich_path):
        data = json.load(open(rich_path, encoding='utf-8'))
        logo = data.get('logo', '')
        m = re.search(r'domain=([^&]+)', logo)
        if m:
            domain = m.group(1).strip().lower()
        else:
            review = data.get('fullReview', '')
            m2 = re.search(r'https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})', review)
            if m2:
                domain = m2.group(1).strip().lower()

    if not domain:
        # Known domains or slug-based
        domain = f"{slug}.com"

    # Try Favicone then Google
    success = False
    for url in [f"https://favicone.com/{domain}?s=256", f"https://www.google.com/s2/favicons?domain={domain}&sz=256"]:
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=4) as r:
                data = r.read()
                img = Image.open(io.BytesIO(data))
                if img.size[0] >= 32 and img.size[1] >= 32:
                    print(f"[{idx+1}/30] SUCCESS {slug} ({domain}): {img.size} via {url[:25]}")
                    found_icons += 1
                    success = True
                    break
        except Exception:
            continue
    
    if not success:
        not_found.append((slug, domain))
        print(f"[{idx+1}/30] NOT FOUND {slug} ({domain})")

print(f"\nSummary of first 30: Found {found_icons}, Not Found {len(not_found)}")
