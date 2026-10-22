import os, urllib.request, io, json
from PIL import Image
import numpy as np

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"

# 1. SQUARE BROKER MARKS (Favicon / High-Res App Icon)
# We map slug to domain or local file
SQUARE_MARK_DOMAINS = {
    "ig": "ig.com",
    "dukascopy": "dukascopy.com",
    "doo-prime": "dooprime.com",
    "saxo-bank": "home.saxo",
    "swissquote": "swissquote.com",
    "xtb": "xtb.com",
    "pepperstone": "pepperstone.com",
    "tradestation": "tradestation.com",
    "lmax": "lmax.com",
    "naga": "naga.com",
    "neuron-markets": "neuronmarkets.com",
    "rakuten-securities": "rakuten-sec.co.jp",
    "roboforex": "roboforex.com",
    "robomarkets": "robomarkets.com",
    "fxchoice": "fxchoice.com",
    "litefinance": "litefinance.com",
    "orbex": "orbex.com",
    "xm-japan": "xm.com",
    "degiro": "degiro.com",
    "octa": "octa.com",
}

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

created_square = {}

for slug, domain in SQUARE_MARK_DOMAINS.items():
    # Check if local high-res exists in broker-logos
    local_p = None
    if slug == "degiro":
        local_p = r"C:\OpenclawAISE\products\broker-reviews\broker-logos\Degiro.png"
    elif slug == "octa":
        local_p = r"C:\OpenclawAISE\products\broker-reviews\broker-logos\OctaFX.png"
        
    im = None
    if local_p and os.path.exists(local_p):
        try:
            im = Image.open(local_p).convert("RGBA")
        except Exception:
            im = None
            
    if im is None:
        # Fetch from Google
        url = f"https://www.google.com/s2/favicons?domain={domain}&sz=128"
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=5) as r:
                im = Image.open(io.BytesIO(r.read())).convert("RGBA")
        except Exception as e:
            print(f"Error fetching {slug}: {e}")
            continue

    if im:
        # Scale square mark to 256x256 corner-to-corner
        # Check if content has internal padding
        alpha = im.split()[-1]
        bbox = alpha.getbbox()
        if bbox:
            cw = bbox[2] - bbox[0]
            ch = bbox[3] - bbox[1]
            if cw > 10 and ch > 10:
                crop = im.crop(bbox)
                scale = 254.0 / max(crop.width, crop.height)
                nw = max(1, int(crop.width * scale))
                nh = max(1, int(crop.height * scale))
                res = crop.resize((nw, nh), Image.Resampling.LANCZOS)
                canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
                ox = (256 - nw) // 2
                oy = (256 - nh) // 2
                canvas.paste(res, (ox, oy), res)
                out_p = os.path.join(ARTIFACT_DIR, f"square_mark_{slug}.png")
                canvas.save(out_p, "PNG")
                created_square[slug] = out_p
                print(f"Created square mark for {slug} ({nw}x{nh})")

print(f"\nTotal created square marks: {len(created_square)}")
