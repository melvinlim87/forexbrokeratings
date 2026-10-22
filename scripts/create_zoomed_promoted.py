import os
from PIL import Image, ImageDraw, ImageFont

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"

def create_zoomed_rs_finance():
    print("Zooming RS Finance...")
    raw_path = os.path.join(ARTIFACT_DIR, "rs_finance_real_raw.png")
    emblem = Image.open(raw_path).convert("RGBA")
    bbox = emblem.getbbox()
    if bbox:
        emblem = emblem.crop(bbox)
        
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Scale emblem to height 142px
    aspect = emblem.width / emblem.height
    target_h = 142
    target_w = int(target_h * aspect)
    emblem_res = emblem.resize((target_w, target_h), Image.Resampling.LANCZOS)
    
    ex = (256 - target_w) // 2
    ey = 10
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    draw = ImageDraw.Draw(canvas)
    try:
        font_main = ImageFont.truetype("segoeuib.ttf", 26)
        font_sub = ImageFont.truetype("segoeuib.ttf", 14)
    except:
        font_main = ImageFont.load_default()
        font_sub = ImageFont.load_default()
        
    text_main = "RS FINANCE"
    bbox_m = draw.textbbox((0, 0), text_main, font=font_main)
    tw = bbox_m[2] - bbox_m[0]
    tx = (256 - tw) // 2
    draw.text((tx, 160), text_main, font=font_main, fill=(0, 42, 166, 255))
    
    text_sub = "GLOBAL MARKETS"
    bbox_s = draw.textbbox((0, 0), text_sub, font=font_sub)
    sw = bbox_s[2] - bbox_s[0]
    sx = (256 - sw) // 2
    draw.text((sx, 200), text_sub, font=font_sub, fill=(100, 116, 139, 255))
    
    out_path = os.path.join(ARTIFACT_DIR, "rs_finance_v3_zoomed_tight.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")

def create_zoomed_richsmart():
    print("Zooming RichSmart...")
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
    
    # Scale emblem to height 142px
    e_aspect = emblem_crop.width / emblem_crop.height
    target_eh = 142
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_crop.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 10
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Scale text to width 215px
    t_aspect = text_crop.width / text_crop.height
    target_tw = 215
    target_th = int(target_tw / t_aspect)
    text_res = text_crop.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    
    tx = (256 - target_tw) // 2
    ty = 162
    canvas.paste(text_res, (tx, ty), text_res)
    
    out_path = os.path.join(ARTIFACT_DIR, "richsmart_v3_zoomed_tight.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")

def create_zoomed_axel():
    print("Zooming Axel Private Markets...")
    raw_path = os.path.join(BASE_DIR, "axel_real_official_logo.png")
    raw = Image.open(raw_path).convert("RGBA")
    
    emblem_crop = raw.crop((0, 0, 520, raw.height))
    bbox_e = emblem_crop.getbbox()
    if bbox_e:
        emblem_crop = emblem_crop.crop(bbox_e)
        
    text_crop = raw.crop((520, 0, raw.width, raw.height))
    bbox_t = text_crop.getbbox()
    if bbox_t:
        text_crop = text_crop.crop(bbox_t)
        
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Scale emblem to height 140px
    e_aspect = emblem_crop.width / emblem_crop.height
    target_eh = 140
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_crop.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 8
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Scale text to width 215px
    t_aspect = text_crop.width / text_crop.height
    target_tw = 215
    target_th = int(target_tw / t_aspect)
    text_res = text_crop.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    
    tx = (256 - target_tw) // 2
    ty = 154
    canvas.paste(text_res, (tx, ty), text_res)
    
    draw = ImageDraw.Draw(canvas)
    try:
        sub_font = ImageFont.truetype("segoeuib.ttf", 13)
    except:
        sub_font = ImageFont.load_default()
        
    sub_text = "PRIVATE MARKET"
    bbox_s = draw.textbbox((0, 0), sub_text, font=sub_font)
    sw = bbox_s[2] - bbox_s[0]
    sx = (256 - sw) // 2
    draw.text((sx, 212), sub_text, font=sub_font, fill=(100, 116, 139, 255))
    
    out_path = os.path.join(ARTIFACT_DIR, "axel_pm_v3_zoomed_tight.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")

create_zoomed_rs_finance()
create_zoomed_richsmart()
create_zoomed_axel()
