import os
import shutil
from PIL import Image

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"

DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

# 1. Deploy the 4 promoted broker zoomed logos first
promoted_zoomed = [
    ("babmarkets_v3_zoomed_tight.png", "babmarkets.png"),
    ("rs_finance_v3_zoomed_tight.png", "rs-finance.png"),
    ("richsmart_v3_zoomed_tight.png", "richsmart.png"),
    ("axel_pm_v3_zoomed_tight.png", "axel-private-markets.png"),
]

for src_file, dest_name in promoted_zoomed:
    src_p = os.path.join(ARTIFACT_DIR, src_file)
    if os.path.exists(src_p):
        for d in DEST_DIRS:
            os.makedirs(d, exist_ok=True)
            target = os.path.join(d, dest_name)
            shutil.copy2(src_p, target)
            print(f"Deployed promoted {src_file} -> {target}")

# 2. Batch zoom all remaining logos in public/logos
def zoom_logo(img_path, target_dim=240):
    try:
        im = Image.open(img_path).convert("RGBA")
        w, h = im.size
        if w < 32 or h < 32:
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
            if cw >= 236 and ch >= 236:
                return None # Already fills
            scale = min(target_dim / cw, target_dim / ch)
            if scale <= 1.04:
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
                min_x, min_y, max_x, max_y = w, h, 0, 0
                # Scan pixels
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
                if cw >= 236 and ch >= 236:
                    return None
                scale = min(target_dim / cw, target_dim / ch)
                if scale <= 1.04:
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

primary_logo_dir = DEST_DIRS[0]
skip_promoted = {"babmarkets.png", "rs-finance.png", "richsmart.png", "axel-private-markets.png"}

zoomed_count = 0
for filename in os.listdir(primary_logo_dir):
    if filename.lower() in skip_promoted or not filename.lower().endswith((".png", ".jpg", ".webp")):
        continue
    file_p = os.path.join(primary_logo_dir, filename)
    zoomed = zoom_logo(file_p, target_dim=240)
    if zoomed:
        zoomed_count += 1
        # Save to all destination directories
        for d in DEST_DIRS:
            target_p = os.path.join(d, filename)
            zoomed.save(target_p, "PNG")

print(f"Batch zoom completed! Processed and zoomed {zoomed_count} logos across all CRM directories.")
