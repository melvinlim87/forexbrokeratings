import os
import sys
import shutil
from PIL import Image
import numpy as np

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"

DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

for d in DEST_DIRS:
    os.makedirs(d, exist_ok=True)

# 1. Promoted Brokers (Protected & Deployed)
promoted_zoomed = [
    ("babmarkets_v3_zoomed_tight.png", "babmarkets.png"),
    ("rs_finance_v3_zoomed_tight.png", "rs-finance.png"),
    ("richsmart_v3_zoomed_tight.png", "richsmart.png"),
    ("axel_pm_v3_zoomed_tight.png", "axel-private-markets.png"),
]

protected_slugs = set()

print("--- STEP 1: Deploying Promoted Brokers ---")
for src_f, dest_f in promoted_zoomed:
    src_p = os.path.join(ARTIFACT_DIR, src_f)
    slug = dest_f.replace(".png", "")
    protected_slugs.add(slug)
    if os.path.exists(src_p):
        for d in DEST_DIRS:
            shutil.copy2(src_p, os.path.join(d, dest_f))
        print(f"Deployed promoted: {dest_f}")

# 2. Recomposed Top Prop Firms
print("\n--- STEP 2: Deploying Recomposed Prop Firms ---")
prop_zoomed = [
    ("ftmo_zoomed_tight.png", "ftmo.png"),
    ("topstep_zoomed_tight.png", "topstep.png"),
    ("fundingpips_zoomed_tight.png", "fundingpips.png"),
    ("earn2trade_zoomed_tight.png", "earn2trade.png"),
    ("thefundedtrader_zoomed_tight.png", "thefundedtrader.png"),
]

for src_f, dest_f in prop_zoomed:
    src_p = os.path.join(ARTIFACT_DIR, src_f)
    slug = dest_f.replace(".png", "")
    protected_slugs.add(slug)
    if os.path.exists(src_p):
        for d in DEST_DIRS:
            shutil.copy2(src_p, os.path.join(d, dest_f))
        print(f"Deployed recomposed prop firm: {dest_f}")

# 3. Square Broker Marks
print("\n--- STEP 3: Deploying Square Broker Marks ---")
square_marks = [
    "ig", "dukascopy", "doo-prime", "saxo-bank", "swissquote", "xtb",
    "pepperstone", "tradestation", "lmax", "naga", "neuron-markets",
    "rakuten-securities", "roboforex", "robomarkets", "fxchoice",
    "litefinance", "orbex", "xm-japan", "degiro", "octa"
]

for slug in square_marks:
    src_p = os.path.join(ARTIFACT_DIR, f"square_mark_{slug}.png")
    if os.path.exists(src_p):
        protected_slugs.add(slug)
        dest_f = f"{slug}.png"
        for d in DEST_DIRS:
            shutil.copy2(src_p, os.path.join(d, dest_f))
        print(f"Deployed square mark: {dest_f}")

# 4. Stacked Horizontal Brokers
print("\n--- STEP 4: Deploying Stacked Horizontal Brokers ---")
stacked_brokers = [
    "ayondo", "ca-markets", "cibfx", "m4markets", "opo-finance",
    "hycm", "nordfx", "fxview", "phillipcapital", "gmg-markets",
    "growthup", "flatex-degiro", "flatexdegiro", "fxcentrum", "dif-broker",
    "dmm-fx", "eurotrade", "switch-markets", "wealthsimple", "windsor-brokers", "xs-com"
]

for slug in stacked_brokers:
    src_p = os.path.join(ARTIFACT_DIR, f"stacked_{slug}.png")
    if os.path.exists(src_p):
        protected_slugs.add(slug)
        dest_f = f"{slug}.png"
        for d in DEST_DIRS:
            shutil.copy2(src_p, os.path.join(d, dest_f))
        print(f"Deployed stacked broker: {dest_f}")

# 5. TIGHT ZERO-PADDING ZOOM FOR ALL REMAINING LOGOS
print("\n--- STEP 5: Executing Zero-Padding Tight Zoom Across All Catalog Logos ---")

def tight_zoom(im_path, target_dim=252):
    try:
        im = Image.open(im_path).convert("RGBA")
        w, h = im.size
        if w < 24 or h < 24:
            return None
            
        alpha = im.split()[-1]
        extrema = alpha.getextrema()
        is_transparent = extrema[0] < 220
        
        if is_transparent:
            bbox = im.getbbox()
            if not bbox:
                return None
            cw = bbox[2] - bbox[0]
            ch = bbox[3] - bbox[1]
            if cw >= 250 and ch >= 250:
                return None # Already fills edge-to-edge
            
            # Scale so the larger dimension fills target_dim
            scale = min(target_dim / max(1, cw), target_dim / max(1, ch))
            if scale <= 1.01 and max(cw, ch) >= 248:
                return None
                
            new_w = max(1, int(cw * scale))
            new_h = max(1, int(ch * scale))
            content = im.crop(bbox)
            res = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            ox = (256 - new_w) // 2
            oy = (256 - new_h) // 2
            canvas.paste(res, (ox, oy), res)
            return canvas
        else:
            # Solid background
            c1 = im.getpixel((0, 0))[:3]
            c2 = im.getpixel((w - 1, 0))[:3]
            c3 = im.getpixel((0, h - 1))[:3]
            c4 = im.getpixel((w - 1, h - 1))[:3]
            
            def diff(a, b):
                return max(abs(x - y) for x, y in zip(a, b))
                
            if diff(c1, c2) < 30 and diff(c1, c3) < 30 and diff(c1, c4) < 30:
                bg = c1
                # Scan content pixels
                min_x, min_y, max_x, max_y = w, h, 0, 0
                for x in range(0, w, 2):
                    for y in range(0, h, 2):
                        px = im.getpixel((x, y))[:3]
                        if diff(px, bg) > 22:
                            min_x = min(min_x, x)
                            min_y = min(min_y, y)
                            max_x = max(max_x, x)
                            max_y = max(max_y, y)
                            
                if max_x <= min_x or max_y <= min_y:
                    return None
                    
                cw = max_x - min_x
                ch = max_y - min_y
                if cw >= 250 and ch >= 250:
                    return None
                    
                scale = min(target_dim / max(1, cw), target_dim / max(1, ch))
                if scale <= 1.01 and max(cw, ch) >= 248:
                    return None
                    
                new_w = max(1, int(cw * scale))
                new_h = max(1, int(ch * scale))
                content = im.crop((min_x, min_y, max_x, max_y))
                res = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (256, 256), bg + (255,))
                ox = (256 - new_w) // 2
                oy = (256 - new_h) // 2
                canvas.paste(res, (ox, oy), res)
                return canvas
    except Exception as e:
        return None
    return None

zoomed_count = 0
all_files = [f for f in os.listdir(PRIMARY_LOGO_DIR) if f.lower().endswith((".png", ".jpg", ".webp"))]

for filename in all_files:
    slug = os.path.splitext(filename)[0]
    if slug in protected_slugs:
        continue
    file_p = os.path.join(PRIMARY_LOGO_DIR, filename)
    zoomed = tight_zoom(file_p, target_dim=252)
    if zoomed:
        zoomed_count += 1
        for d in DEST_DIRS:
            target_p = os.path.join(d, filename)
            zoomed.save(target_p, "PNG")

print(f"\n✅ Pipeline Complete!")
print(f"   Protected custom-engineered badges: {len(protected_slugs)}")
print(f"   Tight zero-padding zoomed logos: {zoomed_count}")
print(f"   Total logos synchronized to all 4 directories: {len(all_files)}")
