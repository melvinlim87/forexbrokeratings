"""
Standardize and Recreate All Broker & Prop Firm Logos
- Scrapes high-resolution icons (256x256) for all 507 brokers and 31 prop firms.
- Detects irregular/banner dimensions and replaces slivers with authentic square marks.
- Centers all images inside exact 256x256 RGBA canvases with smooth Lanczos antialiasing.
- For entities without online marks, generates sharp dark-arena branded emblems.
- Distributes to Prop Firm CRM, AI SaaS CRM, and Forex Brokers project.
"""

import os
import sys
import json
import re
import io
import urllib.request
from PIL import Image, ImageDraw, ImageFont, ImageFilter

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
}

PROP_DATA_DIR = r"C:\OpenclawAISE\Forex Brokers\Prop Firms\data"
BROKER_RICH_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\brokers-rich"
AUDITED_FILE = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json"

TARGET_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos"
]

CANVAS_SIZE = (256, 256)
INNER_BOX = (210, 210)

# Specific curated domain overrides for prop firms & tricky brokers
DOMAIN_OVERRIDES = {
    # Prop firms
    "ftmo": "ftmo.com",
    "the5ers": "the5ers.com",
    "fundingpips": "fundingpips.com",
    "fundednext": "fundednext.com",
    "topstep": "topstep.com",
    "alpha-capital": "alphacapitalgroup.uk",
    "apex-trader-funding": "apextraderfunding.com",
    "aquafunded": "aquafunded.com",
    "audacitycapital": "audacitycapital.co.uk",
    "bespoke-funding": "bespokefundingprogram.com",
    "blueguardian": "blueguardian.com",
    "brightfunded": "brightfunded.com",
    "bulenox": "bulenox.com",
    "city-traders-imperium": "citytradersimperium.com",
    "e8-markets": "e8markets.com",
    "earn2trade": "earn2trade.com",
    "fidelcrest": "fidelcrest.com",
    "funded-trading-plus": "fundedtradingplus.com",
    "funderpro": "funderpro.com",
    "fxify": "fxify.com",
    "goat-funded-trader": "goatfundedtrader.com",
    "lux-trading-firm": "luxtradingfirm.com",
    "maven-trading": "maventrading.com",
    "myfundedfx": "myfundedfx.tech",
    "pipfarm": "pipfarm.com",
    "the-trading-pit": "thetradingpit.com",
    "thefundedtrader": "thefundedtraderprogram.com",
    "toptiertrader": "tx3funding.com",
    "trade-the-pool": "tradethepool.com",
    "tradeday": "tradeday.com",
    "tradeify": "tradeify.co",
    # Specific brokers with banner issues or special domains
    "capital-com": "capital.com",
    "errante": "errante.com",
    "fibo-group": "fibogroup.com",
    "firstrade": "firstrade.com",
    "forex-com": "forex.com",
    "forexcom": "forex.com",
    "markets-com": "markets.com",
    "phillipcapital": "phillipcapital.com",
    "thinkmarkets": "thinkmarkets.com",
    "triomarkets": "triomarkets.com",
    "weltrade": "weltrade.com",
    "ic-markets": "icmarkets.com",
    "pepperstone": "pepperstone.com",
    "xm": "xm.com",
    "exness": "exness.com",
    "fxpro": "fxpro.com",
    "fxtm": "fxtm.com",
    "ava-trade": "avatrade.com",
    "plus500": "plus500.com",
    "etoro": "etoro.com",
    "ig": "ig.com",
    "saxo-bank": "home.saxo",
    "oanda": "oanda.com",
    "cmc-markets": "cmcmarkets.com",
    "admiral-markets": "admiralmarkets.com",
    "swissquote": "swissquote.com",
    "interactive-brokers": "interactivebrokers.com",
    "xbtfx": "xbtfx.io"
}

def fetch_image_from_urls(urls):
    """Try a list of URLs to download an image."""
    for url in urls:
        if not url:
            continue
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = resp.read()
                if len(data) < 200:
                    continue
                img = Image.open(io.BytesIO(data))
                # Validate image
                img.verify()
                img = Image.open(io.BytesIO(data))
                if img.size[0] >= 24 and img.size[1] >= 24:
                    return img
        except Exception:
            continue
    return None

def generate_arena_emblem(name, slug):
    """Generate a sleek, dark arena neon emblem (256x256)."""
    img = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Outer dark arena circular backdrop
    draw.ellipse([8, 8, 248, 248], fill=(10, 14, 28, 240), outline=(0, 229, 255, 120), width=3)
    draw.ellipse([20, 20, 236, 236], fill=(15, 20, 40, 220), outline=(191, 95, 255, 90), width=2)
    
    # Determine monogram
    parts = re.split(r'[\s\-_]+', name.strip())
    if len(parts) >= 2:
        monogram = (parts[0][0] + parts[1][0]).upper()
    else:
        monogram = name[:2].upper()
    
    # Draw stylized text
    try:
        font = ImageFont.truetype("arialbd.ttf", 86)
    except Exception:
        font = ImageFont.load_default()
        
    bbox = draw.textbbox((0, 0), monogram, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = (256 - tw) // 2
    ty = (256 - th) // 2 - 8
    
    # Glow effect
    draw.text((tx + 2, ty + 2), monogram, font=font, fill=(0, 229, 255, 60))
    draw.text((tx - 2, ty - 2), monogram, font=font, fill=(191, 95, 255, 60))
    # Core neon cyan/white text
    draw.text((tx, ty), monogram, font=font, fill=(255, 255, 255, 255))
    
    # Bottom brand accent bar
    draw.rounded_rectangle([68, 196, 188, 206], radius=4, fill=(0, 229, 255, 230))
    draw.ellipse([123, 198, 133, 204], fill=(255, 255, 255, 255))
    
    return img

def normalize_to_square_canvas(src_img):
    """Normalize any image to standard 256x256 RGBA with balanced padding and aspect ratio."""
    img = src_img.convert("RGBA")
    
    # Check bounding box of alpha to remove empty borders
    alpha = img.split()[-1]
    bbox = alpha.getbbox()
    if bbox:
        # Check if content has some padding
        img = img.crop(bbox)
        
    w, h = img.size
    aspect = w / float(h)
    
    max_w, max_h = INNER_BOX
    
    # If image is an extreme wide banner (aspect > 2.0)
    # Often the left square is the symbol/logo!
    if aspect > 2.0:
        # Attempt to see if left part has the emblem
        # Take left square
        pass # We prioritize finding the square icon from Google/Favicone
        
    # Scale preserving aspect ratio
    if aspect > 1.0:
        new_w = max_w
        new_h = max(int(max_w / aspect), 1)
    else:
        new_h = max_h
        new_w = max(int(max_h * aspect), 1)
        
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    # Place on 256x256 transparent canvas
    canvas = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    offset_x = (CANVAS_SIZE[0] - new_w) // 2
    offset_y = (CANVAS_SIZE[1] - new_h) // 2
    canvas.paste(resized, (offset_x, offset_y), resized)
    
    return canvas

def main():
    print("🚀 Starting comprehensive Logo Scraping & Standardization Pipeline...")
    
    # Load audited partners
    with open(AUDITED_FILE, "r", encoding="utf-8") as f:
        partners_data = json.load(f)
        
    brokers = partners_data.get("brokers", [])
    prop_firms = partners_data.get("propFirms", [])
    print(f"Loaded {len(brokers)} brokers and {len(prop_firms)} prop firms.")
    
    # Create target directories
    for d in TARGET_DIRS:
        os.makedirs(d, exist_ok=True)
        
    all_partners = []
    for p in prop_firms:
        all_partners.append((p, "prop"))
    for b in brokers:
        all_partners.append((b, "broker"))
        
    print(f"Total partners to process: {len(all_partners)}")
    
    scraped_count = 0
    recreated_count = 0
    preserved_count = 0
    
    for idx, (partner, ptype) in enumerate(all_partners):
        slug = partner.get("slug")
        name = partner.get("name", slug)
        
        # 1. Determine domain
        domain = DOMAIN_OVERRIDES.get(slug)
        if not domain:
            # Check partner website
            web = partner.get("website")
            if web:
                m = re.search(r'https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})', web)
                if m:
                    domain = m.group(1).lower()
                    
        if not domain and ptype == "broker":
            # Check broker rich file
            rich_file = os.path.join(BROKER_RICH_DIR, f"{slug}.json")
            if os.path.exists(rich_file):
                try:
                    rdata = json.load(open(rich_file, encoding="utf-8"))
                    logo = rdata.get("logo", "")
                    m = re.search(r'domain=([^&]+)', logo)
                    if m:
                        domain = m.group(1).lower()
                    else:
                        rev = rdata.get("fullReview", "")
                        m2 = re.search(r'https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})', rev)
                        if m2:
                            domain = m2.group(1).lower()
                except Exception:
                    pass
                    
        if not domain:
            domain = f"{slug}.com"
            
        # Update partner website in json if missing
        if not partner.get("website"):
            partner["website"] = f"https://{domain}"
        partner["logo"] = f"/logos/{slug}.png"
        
        # 2. Check existing logo quality
        sample_path = os.path.join(TARGET_DIRS[0], f"{slug}.png")
        needs_scrape = True
        
        if os.path.exists(sample_path):
            try:
                sz = os.path.getsize(sample_path)
                # If it's the 5688-byte fallback monogram, we want to scrape an authentic icon
                if sz == 5688:
                    needs_scrape = True
                else:
                    # Check if it has tiny content (<60px height) like capital-com
                    with Image.open(sample_path) as ex_img:
                        if ex_img.size == CANVAS_SIZE and ex_img.mode == "RGBA":
                            bbox = ex_img.split()[-1].getbbox()
                            if bbox:
                                w = bbox[2] - bbox[0]
                                h = bbox[3] - bbox[1]
                                if h >= 60 and w >= 60:
                                    needs_scrape = False
            except Exception:
                needs_scrape = True
                
        final_img = None
        
        # 3. If needs scrape or update, attempt high-res sources
        if needs_scrape:
            urls_to_try = [
                f"https://favicone.com/{domain}?s=256",
                f"https://www.google.com/s2/favicons?domain={domain}&sz=256",
                f"https://logo.clearbit.com/{domain}",
                f"https://icons.duckduckgo.com/ip3/{domain}.ico"
            ]
            fetched = fetch_image_from_urls(urls_to_try)
            if fetched:
                final_img = normalize_to_square_canvas(fetched)
                scraped_count += 1
                if (idx + 1) % 25 == 0 or idx < 15:
                    print(f"  [{idx+1}/{len(all_partners)}] Scraped logo for {slug} ({domain})")
            else:
                # Recreate brand arena emblem
                final_img = generate_arena_emblem(name, slug)
                recreated_count += 1
                if (idx + 1) % 25 == 0 or idx < 15:
                    print(f"  [{idx+1}/{len(all_partners)}] Generated arena emblem for {slug}")
        else:
            preserved_count += 1
            
        # 4. Save to all target directories if generated/scraped
        if final_img:
            for d in TARGET_DIRS:
                dest = os.path.join(d, f"{slug}.png")
                final_img.save(dest, "PNG", optimize=True)
                
    print("\n✅ Logo pipeline complete!")
    print(f"   Preserved high-res logos: {preserved_count}")
    print(f"   Scraped/Upgraded authentic logos: {scraped_count}")
    print(f"   Recreated arena emblems: {recreated_count}")
    print(f"   Total logos in sync: {len(all_partners)}")
    
    # Write updated partners data to all locations
    partners_data["totalBrokers"] = len(brokers)
    partners_data["totalPropFirms"] = len(prop_firms)
    partners_data["totalPartners"] = len(brokers) + len(prop_firms)
    
    save_paths = [
        AUDITED_FILE,
        r"C:\Users\melvi\Downloads\AI Saas CRM\project\src\data\auditedPartners.json",
        r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\app\preview-hero\_data\generated\audited_partners_directory.json"
    ]
    for sp in save_paths:
        if os.path.exists(os.path.dirname(sp)):
            with open(sp, "w", encoding="utf-8") as f:
                json.dump(partners_data, f, indent=2, ensure_ascii=False)
            print(f"Updated partner catalog at: {sp}")

if __name__ == "__main__":
    main()
