import urllib.request
from PIL import Image
import io

tiny_partners = [
    ('capital-com', 'capital.com'),
    ('errante', 'errante.com'),
    ('fibo-group', 'fibogroup.com'),
    ('firstrade', 'firstrade.com'),
    ('forex-com', 'forex.com'),
    ('forexcom', 'forex.com'),
    ('markets-com', 'markets.com'),
    ('phillipcapital', 'phillipcapital.com'),
    ('thinkmarkets', 'thinkmarkets.com'),
    ('triomarkets', 'triomarkets.com'),
    ('weltrade', 'weltrade.com')
]

headers = {'User-Agent': 'Mozilla/5.0'}

for slug, domain in tiny_partners:
    print(f"\n--- Checking {slug} ({domain}) ---")
    # Test Favicone
    try:
        req = urllib.request.Request(f"https://favicone.com/{domain}?s=256", headers=headers)
        with urllib.request.urlopen(req, timeout=5) as r:
            img = Image.open(io.BytesIO(r.read()))
            print(f"  Favicone: size={img.size}, mode={img.mode}")
    except Exception as e:
        print(f"  Favicone err: {e}")

    # Test Google
    try:
        req = urllib.request.Request(f"https://www.google.com/s2/favicons?domain={domain}&sz=256", headers=headers)
        with urllib.request.urlopen(req, timeout=5) as r:
            img = Image.open(io.BytesIO(r.read()))
            print(f"  Google 256: size={img.size}, mode={img.mode}")
    except Exception as e:
        print(f"  Google err: {e}")
