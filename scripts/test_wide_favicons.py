import os, urllib.request, io
from PIL import Image

TEST_LIST = [
    # Prop firms
    ("ftmo", "ftmo.com"),
    ("topstep", "topstep.com"),
    ("fundingpips", "fundingpips.com"),
    ("earn2trade", "earn2trade.com"),
    ("the5ers", "the5ers.com"),
    ("thefundedtrader", "thefundedtraderprogram.com"),
    # Sample wide brokers
    ("ig", "ig.com"),
    ("octa", "octafx.com"),
    ("pepperstone", "pepperstone.com"),
    ("saxo-bank", "home.saxo"),
    ("swissquote", "swissquote.com"),
    ("xtb", "xtb.com"),
    ("roboforex", "roboforex.com"),
    ("doo-prime", "dooprime.com"),
    ("dukascopy", "dukascopy.com"),
    ("naga", "naga.com"),
    ("tradestation", "tradestation.com"),
    ("wealthsimple", "wealthsimple.com"),
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

for slug, domain in TEST_LIST:
    # Check favicone 256
    fav_url = f"https://favicone.com/{domain}?s=256"
    try:
        req = urllib.request.Request(fav_url, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = resp.read()
            im = Image.open(io.BytesIO(data)).convert("RGBA")
            bbox = im.getbbox()
            cw = bbox[2] - bbox[0] if bbox else 0
            ch = bbox[3] - bbox[1] if bbox else 0
            print(f"[FAVICONE] {slug:<16} ({domain}): size={im.size} bbox_content={cw}x{ch}")
    except Exception as e:
        print(f"[FAVICONE ERROR] {slug} ({domain}): {e}")
