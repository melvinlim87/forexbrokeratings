import urllib.request, io, json, os, re
from PIL import Image

CRM_JSON = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json"
PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"

with open(CRM_JSON, "r", encoding="utf-8") as f:
    data = json.load(f)

headers = {'User-Agent': 'Mozilla/5.0'}

# Find all wide brokers
wide_brokers = []
for b in data['brokers']:
    slug = b['slug']
    p = os.path.join(PRIMARY_LOGO_DIR, f"{slug}.png")
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        cw = bbox[2] - bbox[0]
        ch = bbox[3] - bbox[1]
        ar = cw / max(1, ch)
        if ar > 1.55:
            # Extract domain
            web = b.get("website", "")
            domain = ""
            m = re.search(r'https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})', web)
            if m:
                domain = m.group(1).lower()
            if not domain:
                domain = f"{slug.replace('-', '')}.com"
            wide_brokers.append((slug, b['name'], domain, round(ar, 2), (cw, ch)))

print(f"Total wide brokers: {len(wide_brokers)}")

results = []
for slug, name, domain, ar, content_dim in wide_brokers:
    url = f"https://www.google.com/s2/favicons?domain={domain}&sz=128"
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=4) as r:
            data_bytes = r.read()
            im = Image.open(io.BytesIO(data_bytes)).convert("RGBA")
            bbox = im.getbbox()
            cw = bbox[2] - bbox[0] if bbox else 0
            ch = bbox[3] - bbox[1] if bbox else 0
            # If Google returns default globe, cw/ch is typically 16 or empty or 128
            results.append({
                "slug": slug,
                "name": name,
                "domain": domain,
                "orig_ar": ar,
                "fav_size": im.size,
                "fav_content": (cw, ch),
                "fav_ar": round(cw / max(1, ch), 2)
            })
            print(f"OK: {slug:<22} ({domain:<22}) -> fav={im.size} content={cw}x{ch} ar={round(cw/max(1,ch),2)}")
    except Exception as e:
        print(f"ERR: {slug:<22} ({domain:<22}) -> {e}")

print("\nFinished testing wide brokers!")
