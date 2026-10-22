import urllib.request
from PIL import Image
import io

test_domains = [
    ('capital-com', 'capital.com'),
    ('forex-com', 'forex.com'),
    ('thinkmarkets', 'thinkmarkets.com'),
    ('tradeify', 'tradeify.co'),
    ('toptiertrader', 'tx3funding.com'),
    ('trade-the-pool', 'tradethepool.com'),
    ('bespoke-funding', 'bespokefundingprogram.com')
]

headers = {'User-Agent': 'Mozilla/5.0'}

for slug, domain in test_domains:
    # Try Google 256
    g_url = f"https://www.google.com/s2/favicons?domain={domain}&sz=256"
    try:
        req = urllib.request.Request(g_url, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Google 256 for {slug} ({domain}): format={img.format}, size={img.size}, mode={img.mode}")
    except Exception as e:
        print(f"Google 256 error {slug}: {e}")

    # Try Favicone 256
    f_url = f"https://favicone.com/{domain}?s=256"
    try:
        req = urllib.request.Request(f_url, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Favicone 256 for {slug} ({domain}): format={img.format}, size={img.size}, mode={img.mode}")
    except Exception as e:
        print(f"Favicone 256 error {slug}: {e}")
