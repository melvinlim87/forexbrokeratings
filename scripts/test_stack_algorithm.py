import os
from PIL import Image
import numpy as np

PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"
OUT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"

def test_stack(slug, split_x):
    p = os.path.join(PRIMARY_LOGO_DIR, f"{slug}.png")
    im = Image.open(p).convert("RGBA")
    bbox = im.getbbox()
    if not bbox:
        return
    crop = im.crop(bbox)
    
    # Split
    emblem_raw = crop.crop((0, 0, split_x, crop.height))
    text_raw = crop.crop((split_x, 0, crop.width, crop.height))
    
    ebbox = emblem_raw.getbbox()
    tbbox = text_raw.getbbox()
    if not ebbox or not tbbox:
        print(f"Failed bbox for {slug}")
        return
        
    emblem = emblem_raw.crop(ebbox)
    text = text_raw.crop(tbbox)
    
    canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    
    # Target emblem height: 130
    eh = 130
    ew = max(1, int(eh * (emblem.width / emblem.height)))
    if ew > 220:
        ew = 220
        eh = max(1, int(ew / (emblem.width / emblem.height)))
    res_e = emblem.resize((ew, eh), Image.Resampling.LANCZOS)
    
    # Target text width: 220
    tw = 220
    th = max(1, int(tw / (text.width / text.height)))
    if th > 70:
        th = 70
        tw = max(1, int(th * (text.width / text.height)))
    res_t = text.resize((tw, th), Image.Resampling.LANCZOS)
    
    # Total content height
    total_h = eh + 12 + th
    start_y = max(8, (256 - total_h) // 2)
    
    ex = (256 - ew) // 2
    ey = start_y
    canvas.paste(res_e, (ex, ey), res_e)
    
    tx = (256 - tw) // 2
    ty = ey + eh + 12
    canvas.paste(res_t, (tx, ty), res_t)
    
    out_p = os.path.join(OUT_DIR, f"stacked_test_{slug}.png")
    canvas.save(out_p, "PNG")
    print(f"Saved {out_p}: emblem={ew}x{eh}, text={tw}x{th}, total_h={total_h}")

test_stack("cibfx", 107)
test_stack("hycm", 115)
test_stack("fxview", 100)
test_stack("ayondo", 96)
test_stack("m4markets", 69)
