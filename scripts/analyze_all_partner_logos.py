import os
import json
from PIL import Image

CRM_JSON = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\src\data\auditedPartners.json"
PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"

with open(CRM_JSON, "r", encoding="utf-8") as f:
    data = json.load(f)

prop_firms = data["propFirms"]
brokers = data["brokers"]

print(f"Total Prop Firms: {len(prop_firms)}")
print(f"Total Brokers: {len(brokers)}")

def check_logo(slug, name):
    fname = f"{slug}.png"
    p = os.path.join(PRIMARY_LOGO_DIR, fname)
    if not os.path.exists(p):
        return {"slug": slug, "name": name, "status": "missing", "path": None}
    
    try:
        im = Image.open(p).convert("RGBA")
        w, h = im.size
        
        # Calculate bounding box of non-transparent pixels or non-background pixels
        alpha = im.split()[-1]
        extrema = alpha.getextrema()
        is_transparent = extrema[0] < 220
        
        if is_transparent:
            bbox = im.getbbox()
            if not bbox:
                return {"slug": slug, "name": name, "status": "blank", "dim": (w, h)}
            cw = bbox[2] - bbox[0]
            ch = bbox[3] - bbox[1]
            pad_left = bbox[0]
            pad_top = bbox[1]
            pad_right = w - bbox[2]
            pad_bottom = h - bbox[3]
            fill_w = cw / w
            fill_h = ch / h
            aspect = cw / max(1, ch)
            return {
                "slug": slug,
                "name": name,
                "status": "transparent",
                "dim": (w, h),
                "bbox": bbox,
                "content_dim": (cw, ch),
                "fill_ratio": (round(fill_w, 2), round(fill_h, 2)),
                "aspect": round(aspect, 2),
                "paddings": (pad_left, pad_top, pad_right, pad_bottom)
            }
        else:
            # Solid background
            c1 = im.getpixel((0, 0))[:3]
            c2 = im.getpixel((w - 1, 0))[:3]
            c3 = im.getpixel((0, h - 1))[:3]
            c4 = im.getpixel((w - 1, h - 1))[:3]
            def diff(a, b):
                return max(abs(x - y) for x, y in zip(a, b))
            
            bg = c1
            is_uniform_bg = diff(c1, c2) < 30 and diff(c1, c3) < 30 and diff(c1, c4) < 30
            
            # Scan for content bounding box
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
                return {"slug": slug, "name": name, "status": "uniform_solid", "dim": (w, h), "bg": bg}
            
            cw = max_x - min_x
            ch = max_y - min_y
            fill_w = cw / w
            fill_h = ch / h
            aspect = cw / max(1, ch)
            return {
                "slug": slug,
                "name": name,
                "status": "solid_bg",
                "dim": (w, h),
                "bg": bg,
                "bbox": (min_x, min_y, max_x, max_y),
                "content_dim": (cw, ch),
                "fill_ratio": (round(fill_w, 2), round(fill_h, 2)),
                "aspect": round(aspect, 2),
                "paddings": (min_x, min_y, w - max_x, h - max_y)
            }
    except Exception as e:
        return {"slug": slug, "name": name, "status": f"error: {e}"}

print("\n=== AUDITING ALL 31 PROP FIRMS ===")
pf_results = [check_logo(p["slug"], p["name"]) for p in prop_firms]
for r in pf_results:
    if r["status"] in ("missing", "blank", "error"):
        print(f"[WARN] {r['slug']} ({r['name']}): {r['status']}")
    else:
        cw, ch = r["content_dim"]
        ar = r["aspect"]
        fw, fh = r["fill_ratio"]
        pad = r["paddings"]
        notes = []
        if ar > 1.6:
            notes.append(f"WIDE_ASPECT ar={ar}")
        if fw < 0.85 or fh < 0.85:
            notes.append(f"LOW_FILL fw={fw} fh={fh}")
        note_str = " | ".join(notes) if notes else "OPTIMAL"
        print(f"{r['slug']:<25} | status={r['status']:<12} | content={cw}x{ch} | ar={ar:<4} | fill={fw}x{fh} | pad={pad} | {note_str}")

print("\n=== AUDITING ALL 510 BROKERS SUMMARY ===")
b_results = [check_logo(p["slug"], p["name"]) for p in brokers]
missing = [r for r in b_results if r["status"] == "missing"]
blank = [r for r in b_results if r["status"] == "blank"]
errors = [r for r in b_results if "error" in r["status"]]
wide = [r for r in b_results if r.get("aspect", 1.0) > 1.6]
low_fill = [r for r in b_results if r.get("fill_ratio", (1.0, 1.0))[0] < 0.85 and r.get("fill_ratio", (1.0, 1.0))[1] < 0.85]

print(f"Missing broker logos: {len(missing)}")
print(f"Blank broker logos: {len(blank)}")
print(f"Error broker logos: {len(errors)}")
print(f"Wide aspect ratio (>1.6:1) broker logos: {len(wide)}")
print(f"Low fill (<85% on both dimensions) broker logos: {len(low_fill)}")

if wide:
    print("\nSample Wide Broker Logos:")
    for r in wide[:25]:
        print(f"  {r['slug']:<25} | {r['name']:<25} | content={r['content_dim']} | ar={r['aspect']} | fill={r['fill_ratio']}")

if low_fill:
    print("\nSample Low Fill Broker Logos:")
    for r in low_fill[:25]:
        print(f"  {r['slug']:<25} | {r['name']:<25} | content={r['content_dim']} | ar={r['aspect']} | fill={r['fill_ratio']}")
