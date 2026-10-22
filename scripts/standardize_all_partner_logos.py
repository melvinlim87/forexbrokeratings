import os
import sys
import json
import re
import io
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageDraw, ImageFont

# Source directories
LOCAL_DIRS = [
    r"C:\OpenclawAISE\products\broker-reviews\broker-logos",
    r"C:\OpenclawAISE\WSL\rebate-platform\static\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
    r"C:\OpenclawAISE\bestforexbrokers\public\logos",
]

# Destination directories
DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

for d in DEST_DIRS:
    os.makedirs(d, exist_ok=True)

TARGET_SIZE = (256, 256)
CONTENT_BOX = 210

# Scan all local logo files and build normalized index
local_file_map = {}
for d in LOCAL_DIRS:
    if not os.path.exists(d):
        continue
    for f in os.listdir(d):
        ext = os.path.splitext(f)[1].lower()
        if ext in ['.png', '.jpg', '.jpeg', '.webp', '.ico', '.svg']:
            base = os.path.splitext(f)[0]
            clean_key = re.sub(r'[^a-z0-9]', '', base.lower())
            if clean_key and clean_key not in local_file_map:
                local_file_map[clean_key] = os.path.join(d, f)

print(f"Indexed {len(local_file_map)} local logo files.")

# Known aliases mapping
ALIASES = {
    'alpha-capital': 'capital',
    'apex-trader-funding': 'apex',
    'audacitycapital': 'audacitycapital',
    'blueguardian': 'blueguardian',
    'brightfunded': 'brightfunded',
    'e8-markets': 'e8markets',
    'earn2trade': 'earn2trade',
    'fidelcrest': 'fidelcrest',
    'ftmo': 'ftmo',
    'funded-trading-plus': 'fundedtradingplus',
    'fundednext': 'fundednext',
    'funderpro': 'funderpro',
    'fundingpips': 'fundingpips',
    'goat-funded-trader': 'goatfunded',
    'myfundedfx': 'myfundedfx',
    'the-trading-pit': 'thetradingpit',
    'the5ers': 'the5ers',
    'thefundedtrader': 'fundedtrader',
    'topstep': 'topstep',
    'ic-markets': 'icmarkets',
    'xm': 'xm',
    'exness': 'exness',
    'pepperstone': 'pepperstone',
    'fbs': 'fbs',
    'avatrade': 'avatrade',
    'forex-com': 'forexcom',
    'ig': 'ig',
    'saxo': 'saxobank',
    'oanda': 'oanda',
    'plus500': 'plus500',
    'cmc-markets': 'cmcmarkets',
    'interactive-brokers': 'interactivebrokers',
    'xtb': 'xtb',
    'fp-markets': 'fpmarkets',
    'blackbull-markets': 'blackbull',
}

def standardize_image_buffer(img_buffer_or_path):
    """Normalize any image to a 256x256 RGBA image centered in a 210x210 box."""
    try:
        if isinstance(img_buffer_or_path, str):
            if img_buffer_or_path.lower().endswith('.svg'):
                # For SVGs, we'll return None and copy directly or let browser render
                return None
            img = Image.open(img_buffer_or_path).convert("RGBA")
        else:
            img = Image.open(io.BytesIO(img_buffer_or_path)).convert("RGBA")

        # Trim transparent background
        bbox = img.getbbox()
        if bbox:
            img = img.crop(bbox)

        w, h = img.size
        scale = min(CONTENT_BOX / w, CONTENT_BOX / h)
        new_w = max(1, int(w * scale))
        new_h = max(1, int(h * scale))

        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
        offset_x = (TARGET_SIZE[0] - new_w) // 2
        offset_y = (TARGET_SIZE[1] - new_h) // 2
        canvas.paste(resized, (offset_x, offset_y), resized)
        return canvas
    except Exception as e:
        return None

def create_branded_monogram(name, color_hex="#00e5ff"):
    """Create a sleek 256x256 dark arena badge monogram."""
    canvas = Image.new("RGBA", TARGET_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    margin = 16
    draw.rounded_rectangle(
        [margin, margin, TARGET_SIZE[0] - margin, TARGET_SIZE[1] - margin],
        radius=44,
        fill=(12, 16, 32, 245),
        outline=(0, 229, 255, 120),
        width=3
    )
    draw.rounded_rectangle(
        [margin + 6, margin + 6, TARGET_SIZE[0] - margin - 6, TARGET_SIZE[1] - margin - 6],
        radius=38,
        outline=(191, 95, 255, 70),
        width=2
    )

    words = re.sub(r'[^a-zA-Z0-9 ]', ' ', name).strip().split()
    if not words:
        initials = "??"
    elif len(words) == 1:
        initials = words[0][:2].upper()
    else:
        initials = (words[0][0] + words[1][0]).upper()

    try:
        font = ImageFont.truetype("arial.ttf", 80)
    except:
        font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), initials, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    text_x = (TARGET_SIZE[0] - text_w) // 2
    text_y = (TARGET_SIZE[1] - text_h) // 2 - 8

    draw.text((text_x + 1, text_y + 1), initials, fill=(0, 229, 255, 160), font=font)
    draw.text((text_x, text_y), initials, fill=(255, 255, 255, 255), font=font)
    return canvas

def fetch_domain_logo(domain):
    """Fetch high resolution icon for domain."""
    if not domain:
        return None
    clean_domain = domain.lower().replace('https://', '').replace('http://', '').split('/')[0]
    urls = [
        f"https://favicone.com/{clean_domain}?s=256",
        f"https://logo.clearbit.com/{clean_domain}",
        f"https://www.google.com/s2/favicons?domain={clean_domain}&sz=256",
    ]
    for url in urls:
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
            with urllib.request.urlopen(req, timeout=3.5) as resp:
                data = resp.read()
                if len(data) > 100:
                    canvas = standardize_image_buffer(data)
                    if canvas:
                        return canvas
        except:
            pass
    return None

def process_entity(entity):
    slug = entity.get('slug')
    name = entity.get('name', slug)
    filename = f"{slug}.png"

    # Check if already exists in target
    primary_dest = os.path.join(DEST_DIRS[0], filename)
    if os.path.exists(primary_dest):
        return slug, "already_exists"

    clean_slug = re.sub(r'[^a-z0-9]', '', slug.lower())
    clean_name = re.sub(r'[^a-z0-9]', '', name.lower())
    alias_key = ALIASES.get(slug, '')
    clean_alias = re.sub(r'[^a-z0-9]', '', alias_key.lower()) if alias_key else ''

    matched_local_path = (
        local_file_map.get(clean_slug) or
        (local_file_map.get(clean_alias) if clean_alias else None) or
        local_file_map.get(clean_name)
    )

    canvas = None
    if matched_local_path:
        canvas = standardize_image_buffer(matched_local_path)

    # If no local file, try remote fetch using domain
    if not canvas:
        domain = None
        if entity.get('website'):
            domain = entity['website']
        elif entity.get('logo') and 'domain=' in entity['logo']:
            m = re.search(r'domain=([^&]+)', entity['logo'])
            if m:
                domain = m.group(1)
        if not domain:
            domain = f"{slug}.com"
        canvas = fetch_domain_logo(domain)

    # Fallback to branded monogram if remote fetch failed
    if not canvas:
        canvas = create_branded_monogram(name)

    # Save to all destination directories
    for d in DEST_DIRS:
        dest_path = os.path.join(d, filename)
        canvas.save(dest_path, "PNG", optimize=True)

    return slug, "created"

def main():
    json_path = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json"
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    all_entities = (data.get('propFirms', []) + data.get('brokers', []))
    print(f"Total entities to process: {len(all_entities)} ({len(data.get('propFirms', []))} Prop Firms + {len(data.get('brokers', []))} Brokers)")

    processed = 0
    with ThreadPoolExecutor(max_workers=14) as executor:
        futures = {executor.submit(process_entity, ent): ent for ent in all_entities}
        for future in as_completed(futures):
            slug, status = future.result()
            processed += 1
            if processed % 50 == 0 or processed == len(all_entities):
                print(f"Progress: {processed}/{len(all_entities)} logos processed...")

    # Now update auditedPartners.json with standardized logo URLs
    for p in data.get('propFirms', []):
        p['logo'] = f"/logos/{p['slug']}.png"
    for b in data.get('brokers', []):
        b['logo'] = f"/logos/{b['slug']}.png"

    # Save to all 3 JSON targets
    json_targets = [
        r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json",
        r"C:\Users\melvi\Downloads\AI Saas CRM\project\src\data\auditedPartners.json",
        r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data/generated\audited_partners_directory.json"
    ]
    for jt in json_targets:
        if os.path.exists(os.path.dirname(jt)):
            with open(jt, 'w', encoding='utf-8') as out_f:
                json.dump(data, out_f, indent=2)
            print(f"Updated {jt}")

    print("All logos standardized and databases updated successfully!")

if __name__ == "__main__":
    main()
