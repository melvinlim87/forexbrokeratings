import os
from PIL import Image

DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

protected_slugs = {
    "babmarkets", "rs-finance", "richsmart", "axel-private-markets",
    "ftmo", "topstep", "fundingpips", "earn2trade", "degiro"
}

updated = 0
for fname in os.listdir(DEST_DIRS[0]):
    if not fname.endswith(".png"):
        continue
    slug = fname.replace(".png", "")
    if slug in protected_slugs:
        continue
        
    p = os.path.join(DEST_DIRS[0], fname)
    try:
        im = Image.open(p).convert("RGBA")
        alpha = im.split()[-1]
        bbox = alpha.getbbox()
        if not bbox:
            continue
            
        cw = bbox[2] - bbox[0]
        ch = bbox[3] - bbox[1]
        
        # If largest dimension is less than 250, zoom it up!
        if max(cw, ch) < 250:
            scale = 252.0 / max(cw, ch)
            crop = im.crop(bbox)
            nw = max(1, int(cw * scale))
            nh = max(1, int(ch * scale))
            res = crop.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            ox = (256 - nw) // 2
            oy = (256 - nh) // 2
            canvas.paste(res, (ox, oy), res)
            
            for d in DEST_DIRS:
                canvas.save(os.path.join(d, fname), "PNG")
            updated += 1
    except Exception as e:
        pass

print(f"Tight zoomed an additional {updated} logos to 252px!")
