"""
Fetch/generate 256x256 PNG brand logos + update lib/logo-tiles.json for all new
December 2026 brokers (28 new licensed 2024-2026 entrants + 27 flagged scam/clone brokers),
then regenerate public/logos/sm/*.webp & fallback thumbnails.
"""

import io
import json
import os
import re
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageDraw, ImageFont

ROOT = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"
LOGOS_DIR = os.path.join(ROOT, "public", "logos")
RICH_DIR = os.path.join(ROOT, "app", "preview-hero", "_data", "generated", "brokers-rich")
BROKERS_JSON = os.path.join(ROOT, "app", "preview-hero", "_data", "generated", "brokers.json")
TILES_JSON = os.path.join(ROOT, "lib", "logo-tiles.json")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"
}
CANVAS_SIZE = (256, 256)
INNER_BOX = (210, 210)


def fetch_image(domain: str):
    urls = [
        f"https://www.google.com/s2/favicons?domain={domain}&sz=256",
        f"https://favicone.com/{domain}?s=256",
        f"https://icons.duckduckgo.com/ip3/{domain}.ico",
    ]
    for url in urls:
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=5.0) as resp:
                data = resp.read()
                if len(data) < 280:
                    continue
                im = Image.open(io.BytesIO(data))
                im.verify()
                im = Image.open(io.BytesIO(data)).convert("RGBA")
                if im.size[0] >= 32 and im.size[1] >= 32:
                    return im
        except Exception:
            continue
    return None


def normalize_square(src_img: Image.Image) -> Image.Image:
    img = src_img.convert("RGBA")
    bbox = img.split()[-1].getbbox()
    if bbox:
        img = img.crop(bbox)
    w, h = img.size
    if w == 0 or h == 0:
        return src_img.resize(CANVAS_SIZE, Image.Resampling.LANCZOS)
    aspect = w / float(h)
    max_w, max_h = INNER_BOX
    if aspect > 1.0:
        new_w = max_w
        new_h = max(int(max_w / aspect), 1)
    else:
        new_h = max_h
        new_w = max(int(max_h * aspect), 1)
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    canvas.paste(resized, ((256 - new_w) // 2, (256 - new_h) // 2), resized)
    return canvas


def generate_emblem(name: str, color_hex: str, is_scam: bool = False) -> Image.Image:
    img = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    c = (color_hex or ("#EF4444" if is_scam else "#10B981")).lstrip("#")
    try:
        rgb = (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
    except Exception:
        rgb = (239, 68, 68) if is_scam else (16, 185, 129)

    bg_outer = (24, 10, 14, 255) if is_scam else (11, 17, 32, 255)
    bg_inner = (38, 15, 21, 255) if is_scam else (17, 26, 48, 255)
    draw.rounded_rectangle([12, 12, 244, 244], radius=48, fill=bg_outer, outline=(*rgb, 220), width=5)
    draw.rounded_rectangle([26, 26, 230, 230], radius=38, fill=bg_inner, outline=(255, 255, 255, 45), width=2)

    cleaned = re.sub(r"\([^)]*\)", "", name).strip()
    parts = [p for p in re.split(r"[\s\-_/]+", cleaned) if p]
    if len(parts) >= 2 and parts[0][0].isalnum() and parts[1][0].isalnum():
        monogram = (parts[0][0] + parts[1][0]).upper()
    else:
        alnum = re.sub(r"[^A-Za-z0-9]", "", cleaned)
        monogram = (alnum[:3] if len(alnum) == 3 else alnum[:2] or "FX").upper()

    font_size = 76 if len(monogram) >= 3 else 90
    try:
        font = ImageFont.truetype("arialbd.ttf", font_size)
    except Exception:
        font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), monogram, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (256 - tw) // 2 - bbox[0]
    ty = (256 - th) // 2 - bbox[1] - 10
    draw.text((tx, ty), monogram, font=font, fill=(255, 255, 255, 255))
    draw.rounded_rectangle([72, 196, 184, 206], radius=5, fill=(*rgb, 240))
    return img


def needs_dark_tile(img: Image.Image) -> bool:
    rgba = img.convert("RGBA")
    pixels = list(rgba.getdata())
    vis = [p for p in pixels if p[3] > 40]
    if not vis:
        return False
    opaque_ratio = len(vis) / float(len(pixels))
    avg_luma = sum(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] for p in vis) / len(vis)
    return opaque_ratio < 0.78 and avg_luma > 212


def resolve_domain(slug: str, b: dict) -> str:
    rf = os.path.join(RICH_DIR, f"{slug}.json")
    web = ""
    if os.path.exists(rf):
        try:
            web = json.load(open(rf, encoding="utf-8")).get("website") or ""
        except Exception:
            pass
    if not web:
        web = b.get("affiliateUrl") or ""
    m = re.search(r"https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})", web)
    return m.group(1).lower() if m else f"{slug}.com"


def process_broker(b: dict):
    slug = b["slug"]
    out_path = os.path.join(LOGOS_DIR, f"{slug}.png")
    if os.path.exists(out_path):
        return (slug, "exists", False)

    is_scam = b.get("operationalStatus") == "flagged_scam"
    name = b.get("name", slug)
    color = "#EF4444" if is_scam else (b.get("logoColor") or "#10B981")

    if is_scam and slug not in ("pocket-option", "quotex"):
        img = generate_emblem(name, color, is_scam=True)
        img.save(out_path, "PNG", optimize=True)
        return (slug, "emblem_scam", False)

    domain = resolve_domain(slug, b)
    fetched = fetch_image(domain)
    if fetched is not None:
        img = normalize_square(fetched)
        dark = needs_dark_tile(img)
        img.save(out_path, "PNG", optimize=True)
        return (slug, "fetched", dark)

    img = generate_emblem(name, color, is_scam=is_scam)
    img.save(out_path, "PNG", optimize=True)
    return (slug, "emblem", False)


def main():
    os.makedirs(LOGOS_DIR, exist_ok=True)
    brokers = json.load(open(BROKERS_JSON, encoding="utf-8")).get("brokers", [])
    tiles = json.load(open(TILES_JSON, encoding="utf-8")) if os.path.exists(TILES_JSON) else {}

    targets = [b for b in brokers if not os.path.exists(os.path.join(LOGOS_DIR, f"{b['slug']}.png"))]
    print(f"Processing {len(targets)} missing logos...")

    counts = {"fetched": 0, "emblem": 0, "emblem_scam": 0, "exists": 0}
    with ThreadPoolExecutor(max_workers=10) as ex:
        futs = [ex.submit(process_broker, b) for b in targets]
        for fut in as_completed(futs):
            slug, mode, dark = fut.result()
            counts[mode] = counts.get(mode, 0) + 1
            if dark:
                tiles[f"/logos/{slug}.png"] = "dark"

    with open(TILES_JSON, "w", encoding="utf-8") as f:
        json.dump(dict(sorted(tiles.items())), f, indent=2)
        f.write("\n")

    print("LOGO_FETCH_DONE", json.dumps(counts))


if __name__ == "__main__":
    main()
