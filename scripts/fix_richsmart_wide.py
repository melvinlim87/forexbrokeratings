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

def fix_richsmart_wide():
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
    
    # Scale emblem to height 138px
    e_aspect = emblem_crop.width / emblem_crop.height
    target_eh = 138
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_crop.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 10
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Scale text to width 224px!
    t_aspect = text_crop.width / text_crop.height
    target_tw = 224
    target_th = int(target_tw / t_aspect)
    text_res = text_crop.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    
    tx = (256 - target_tw) // 2
    ty = 158
    canvas.paste(text_res, (tx, ty), text_res)
    
    out_path = os.path.join(ARTIFACT_DIR, "richsmart_v3_zoomed_tight.png")
    canvas.save(out_path, "PNG")
    for d in DEST_DIRS:
        shutil.copy2(out_path, os.path.join(d, "richsmart.png"))
    print(f"RichSmart wide zoom saved: emblem={target_ew}x{target_eh}, text={target_tw}x{target_th}")

fix_richsmart_wide()
