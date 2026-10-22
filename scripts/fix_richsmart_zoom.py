import os
from PIL import Image

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"

def fix_richsmart():
    raw_path = os.path.join(BASE_DIR, "richsmart_tf1.png")
    raw = Image.open(raw_path).convert("RGBA")
    
    emblem_crop = raw.crop((0, 0, 140, raw.height))
    bbox_e = emblem_crop.getbbox()
    if bbox_e:
        emblem_crop = emblem_crop.crop(bbox_e)
        
    text_crop = raw.crop((150, 0, raw.width, raw.height))
    bbox_t = text_crop.getbbox()
    if bbox_t:
        text_crop = text_crop.crop(bbox_t)
        
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Scale emblem to height 130px
    e_aspect = emblem_crop.width / emblem_crop.height
    target_eh = 132
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_crop.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 10
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Scale text to height 82px
    t_aspect = text_crop.width / text_crop.height
    target_th = 84
    target_tw = int(target_th * t_aspect)
    text_res = text_crop.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    
    tx = (256 - target_tw) // 2
    ty = 152
    canvas.paste(text_res, (tx, ty), text_res)
    
    out_path = os.path.join(ARTIFACT_DIR, "richsmart_v3_zoomed_tight.png")
    canvas.save(out_path, "PNG")
    print(f"Fixed RichSmart saved: {out_path}")

fix_richsmart()
