import urllib.request
import re
import os

urls = [
    ('tradeify', 'https://tradeify.co'),
    ('trade-the-pool', 'https://tradethepool.com'),
    ('toptiertrader', 'https://tx3funding.com'),
    ('bespoke-funding', 'https://bespokefundingprogram.com'),
    ('capital-com', 'https://capital.com'),
    ('forex-com', 'https://www.forex.com'),
    ('thinkmarkets', 'https://www.thinkmarkets.com')
]

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'}

for slug, url in urls:
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as resp:
            html = resp.read().decode('utf-8', errors='ignore')
            print(f"=== {slug} ({url}) ===")
            icons = re.findall(r'<link[^>]+rel=["\'](?:shortcut icon|icon|apple-touch-icon)["\'][^>]+href=["\']([^"\']+)["\']', html, re.I)
            og_images = re.findall(r'<meta[^>]+property=["\']og:image["\'][^>]+content=["\']([^"\']+)["\']', html, re.I)
            print('  Icons:', icons[:4])
            print('  OG Image:', og_images[:2])
    except Exception as e:
        print(f"Error fetching {slug}: {e}")
