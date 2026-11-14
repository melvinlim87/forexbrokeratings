"""
Backfill & Wire All Missing Broker Logos (251 brokers -> 100% 617/617 coverage)
- Preserves 100% of existing files in public/logos/ untouched.
- Wires the 141 brokers whose logo files already exist on disk into brokers.json & atlas-index.json.
- Fetches high-res 256x256 brand icons (or generates crisp dark-arena emblems) in parallel for the 110 Nov-4 brokers.
- Evaluates transparent white-on-light contrast and updates lib/logo-tiles.json so zero logos look washed out.
- Syncs into Prop Firm CRM & AI Saas CRM.
"""

import os
import re
import io
import json
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from PIL import Image, ImageDraw, ImageFont

ROOT = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"
LOGOS_DIR = os.path.join(ROOT, "public", "logos")
RICH_DIR = os.path.join(ROOT, "app", "preview-hero", "_data", "generated", "brokers-rich")
BROKERS_JSON = os.path.join(ROOT, "app", "preview-hero", "_data", "generated", "brokers.json")
ATLAS_JSON = os.path.join(ROOT, "public", "atlas-index.json")
TILES_JSON = os.path.join(ROOT, "lib", "logo-tiles.json")

CRM_LOGO_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
]
CRM_JSONS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\src\data\auditedPartners.json",
]

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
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
            with urllib.request.urlopen(req, timeout=4.5) as resp:
                data = resp.read()
                if len(data) < 220:
                    continue
                im = Image.open(io.BytesIO(data))
                im.verify()
                im = Image.open(io.BytesIO(data)).convert("RGBA")
                # Reject tiny 16x16 generic globe icons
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


def generate_emblem(name: str, color_hex: str) -> Image.Image:
    img = Image.new("RGBA", CANVAS_SIZE, (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    c = color_hex.lstrip("#") if color_hex else "38BDF8"
    try:
        rgb = (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
    except Exception:
        rgb = (56, 189, 248)

    draw.rounded_rectangle([12, 12, 244, 244], radius=48, fill=(11, 17, 32, 255), outline=(*rgb, 210), width=5)
    draw.rounded_rectangle([26, 26, 230, 230], radius=38, fill=(17, 26, 48, 255), outline=(255, 255, 255, 45), width=2)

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
    """Return True if visible pixels are predominantly very bright/white on transparency."""
    rgba = img.convert("RGBA")
    pixels = list(rgba.getdata())
    vis = [p for p in pixels if p[3] > 40]
    if not vis:
        return False
    # If image fills almost entire square with opaque background, light tile border is fine
    opaque_ratio = len(vis) / float(len(pixels))
    avg_luma = sum(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] for p in vis) / len(vis)
    return opaque_ratio < 0.78 and avg_luma > 212


def resolve_domain(slug: str) -> str:
    rf = os.path.join(RICH_DIR, f"{slug}.json")
    if os.path.exists(rf):
        try:
            r = json.load(open(rf, encoding="utf-8"))
            web = r.get("website") or ""
            m = re.search(r"https?://(?:www\.)?([a-zA-Z0-9.-]+\.[a-z]{2,})", web)
            if m:
                return m.group(1).lower()
        except Exception:
            pass
    return f"{slug}.com"


def process_new_broker(b):
    slug = b["slug"]
    name = b.get("name", slug)
    color = b.get("logoColor") or "#38BDF8"
    domain = resolve_domain(slug)
    fetched = fetch_image(domain)
    if fetched is not None:
        final_img = normalize_square(fetched)
        kind = "scraped"
    else:
        final_img = generate_emblem(name, color)
        kind = "emblem"
    dest = os.path.join(LOGOS_DIR, f"{slug}.png")
    final_img.save(dest, "PNG", optimize=True)
    for cdir in CRM_LOGO_DIRS:
        if os.path.exists(cdir):
            final_img.save(os.path.join(cdir, f"{slug}.png"), "PNG", optimize=True)
    dark = needs_dark_tile(final_img)
    return slug, f"/logos/{slug}.png", kind, dark


def main():
    existing_files = {}
    for fname in os.listdir(LOGOS_DIR):
        p = os.path.join(LOGOS_DIR, fname)
        if os.path.isfile(p):
            stem, ext = os.path.splitext(fname)
            if ext.lower() in (".png", ".svg", ".webp", ".jpg", ".jpeg"):
                # Prefer png/svg
                if stem not in existing_files or ext.lower() in (".png", ".svg"):
                    existing_files[stem] = fname

    brokers_doc = json.load(open(BROKERS_JSON, encoding="utf-8"))
    tiles_doc = json.load(open(TILES_JSON, encoding="utf-8")) if os.path.exists(TILES_JSON) else {}

    wired_existing = 0
    to_create = []

    for b in brokers_doc["brokers"]:
        if b.get("logo"):
            continue
        slug = b["slug"]
        if slug in existing_files:
            b["logo"] = f"/logos/{existing_files[slug]}"
            wired_existing += 1
        else:
            to_create.append(b)

    print(f"Wired existing on-disk logos: {wired_existing}; creating new logos for: {len(to_create)}")

    scraped = 0
    emblems = 0
    dark_added = 0
    created_map = {}

    with ThreadPoolExecutor(max_workers=16) as pool:
        futs = {pool.submit(process_new_broker, b): b for b in to_create}
        for fut in as_completed(futs):
            slug, logo_path, kind, is_dark = fut.result()
            created_map[slug] = logo_path
            if kind == "scraped":
                scraped += 1
            else:
                emblems += 1
            if is_dark:
                tiles_doc[logo_path] = "dark"
                dark_added += 1

    for b in brokers_doc["brokers"]:
        if not b.get("logo") and b["slug"] in created_map:
            b["logo"] = created_map[b["slug"]]

    # Build full slug -> logo lookup
    logo_by_slug = {b["slug"]: b["logo"] for b in brokers_doc["brokers"] if b.get("logo")}

    with open(BROKERS_JSON, "w", encoding="utf-8") as f:
        json.dump(brokers_doc, f, indent=2, ensure_ascii=False)
        f.write("\n")

    with open(TILES_JSON, "w", encoding="utf-8") as f:
        json.dump(tiles_doc, f, indent=2, sort_keys=True, ensure_ascii=False)
        f.write("\n")

    # Sync atlas-index.json
    if os.path.exists(ATLAS_JSON):
        atlas_doc = json.load(open(ATLAS_JSON, encoding="utf-8"))
        atlas_updated = 0
        for ab in atlas_doc.get("brokers", []):
            s = ab.get("slug")
            if not ab.get("logo") and s in logo_by_slug:
                ab["logo"] = logo_by_slug[s]
                atlas_updated += 1
        with open(ATLAS_JSON, "w", encoding="utf-8") as f:
            json.dump(atlas_doc, f, separators=(",", ":"), ensure_ascii=False)
        print(f"Updated {atlas_updated} broker logos in atlas-index.json")

    # Sync brokers-rich/*.json where logo is empty
    rich_updated = 0
    for slug, lpath in logo_by_slug.items():
        rf = os.path.join(RICH_DIR, f"{slug}.json")
        if os.path.exists(rf):
            r = json.load(open(rf, encoding="utf-8"))
            if not r.get("logo"):
                r["logo"] = lpath
                with open(rf, "w", encoding="utf-8") as f:
                    json.dump(r, f, indent=2, ensure_ascii=False)
                    f.write("\n")
                rich_updated += 1

    # Sync both CRMs
    for cjson in CRM_JSONS:
        if os.path.exists(cjson):
            cdoc = json.load(open(cjson, encoding="utf-8"))
            for cb in cdoc.get("brokers", []):
                s = cb.get("slug")
                if s in logo_by_slug:
                    cb["logo"] = logo_by_slug[s]
            with open(cjson, "w", encoding="utf-8") as f:
                json.dump(cdoc, f, indent=2, ensure_ascii=False)
                f.write("\n")

    remaining = sum(1 for b in brokers_doc["brokers"] if not b.get("logo"))
    print(f"Done! scraped={scraped}, emblems={emblems}, darkTilesAdded={dark_added}, richUpdated={rich_updated}, remainingWithoutLogo={remaining}")


if __name__ == "__main__":
    main()

