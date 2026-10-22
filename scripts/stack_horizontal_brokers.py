import os
from PIL import Image
import numpy as np

PRIMARY_LOGO_DIR = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"
ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"

SLUGS = [
    "ayondo", "ca-markets", "cibfx", "m4markets", "opo-finance",
    "hycm", "nordfx", "fxview", "phillipcapital", "gmg-markets",
    "growthup", "flatex-degiro", "flatexdegiro", "fxcentrum", "dif-broker",
    "dmm-fx", "eurotrade", "switch-markets", "wealthsimple", "windsor-brokers", "xs-com"
]

stacked_results = {}

for slug in SLUGS:
    p = os.path.join(PRIMARY_LOGO_DIR, f"{slug}.png")
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert("RGBA")
    bbox = im.getbbox()
    if not bbox:
        continue
    crop = im.crop(bbox)
    w, h = crop.size
    ar = w / float(h)
    
    alpha = np.array(crop.split()[-1])
    col_density = np.sum(alpha > 20, axis=0)
    
    # Try finding an optimal split in range 0.15*w to 0.55*w
    search_min = max(1, int(0.15 * w))
    search_max = min(w - 1, int(0.55 * w))
    if search_max <= search_min:
        continue
        
    search_range = range(search_min, search_max)
    min_x = min(search_range, key=lambda x: col_density[x])
    
    # Check if this split produces valid emblem and text
    emblem_raw = crop.crop((0, 0, min_x, h))
    text_raw = crop.crop((min_x, 0, w, h))
    
    ebbox = emblem_raw.getbbox()
    tbbox = text_raw.getbbox()
    
    if ebbox and tbbox:
        ew_raw = ebbox[2] - ebbox[0]
        eh_raw = ebbox[3] - ebbox[1]
        tw_raw = tbbox[2] - tbbox[0]
        th_raw = tbbox[3] - tbbox[1]
        
        # Valid split if both sides have reasonable width/height
        if ew_raw >= 10 and eh_raw >= 10 and tw_raw >= 20 and th_raw >= 10:
            emblem = emblem_raw.crop(ebbox)
            text = text_raw.crop(tbbox)
            
            canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            
            # Target emblem height: 132px
            target_eh = 132
            target_ew = max(1, int(target_eh * (emblem.width / emblem.height)))
            if target_ew > 230:
                target_ew = 230
                target_eh = max(1, int(target_ew / (emblem.width / emblem.height)))
            res_e = emblem.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
            
            # Target text width: 226px
            target_tw = 226
            target_th = max(1, int(target_tw / (text.width / text.height)))
            if target_th > 76:
                target_th = 76
                target_tw = max(1, int(target_th * (text.width / text.height)))
            res_t = text.resize((target_tw, target_th), Image.Resampling.LANCZOS)
            
            total_h = target_eh + 10 + target_th
            start_y = max(6, (256 - total_h) // 2)
            
            ex = (256 - target_ew) // 2
            ey = start_y
            canvas.paste(res_e, (ex, ey), res_e)
            
            tx = (256 - target_tw) // 2
            ty = ey + target_eh + 10
            canvas.paste(res_t, (tx, ty), res_t)
            
            out_p = os.path.join(ARTIFACT_DIR, f"stacked_{slug}.png")
            canvas.save(out_p, "PNG")
            stacked_results[slug] = out_p
            print(f"[OK] Stacked {slug:<18}: emblem={target_ew}x{target_eh}, text={target_tw}x{target_th}, total_h={total_h}")
        else:
            print(f"[SKIP] {slug}: emblem={ew_raw}x{eh_raw}, text={tw_raw}x{th_raw} too small")
    else:
        print(f"[SKIP] {slug}: no bbox")

print(f"\nTotal successfully stacked: {len(stacked_results)}")
