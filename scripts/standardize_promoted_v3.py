import os
from PIL import Image, ImageDraw, ImageFont

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"

def create_stacked_rs_finance():
    print("Generating RS Finance Variation 3...")
    raw_path = os.path.join(ARTIFACT_DIR, "rs_finance_real_raw.png")
    emblem = Image.open(raw_path).convert("RGBA")
    
    # 256x256 clean white badge
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Scale emblem to fit width ~120px, height ~105px
    aspect = emblem.width / emblem.height
    target_h = 108
    target_w = int(target_h * aspect)
    emblem_resized = emblem.resize((target_w, target_h), Image.Resampling.LANCZOS)
    
    # Paste emblem centered horizontally, top y=32
    emblem_x = (256 - target_w) // 2
    emblem_y = 30
    canvas.paste(emblem_resized, (emblem_x, emblem_y), emblem_resized)
    
    # Draw Typography "RS FINANCE"
    draw = ImageDraw.Draw(canvas)
    
    # Try system fonts (Segoe UI, Arial, Trebuchet)
    font_main = None
    font_sub = None
    for font_name in ["segoeuib.ttf", "arialbd.ttf", "tahomabd.ttf"]:
        try:
            font_main = ImageFont.truetype(font_name, 23)
            font_sub = ImageFont.truetype(font_name, 13)
            break
        except:
            continue
    if not font_main:
        font_main = ImageFont.load_default()
        font_sub = ImageFont.load_default()
        
    text_main = "RS FINANCE"
    # Measure text
    bbox = draw.textbbox((0, 0), text_main, font=font_main)
    text_w = bbox[2] - bbox[0]
    text_x = (256 - text_w) // 2
    text_y = 152
    
    # Color matching the emblem's royal blue #002FA7
    draw.text((text_x, text_y), text_main, font=font_main, fill=(0, 42, 166, 255))
    
    # Subtitle: "GLOBAL BROKER" or "FINANCIAL" in sleek slate
    sub_text = "GLOBAL MARKETS"
    bbox_sub = draw.textbbox((0, 0), sub_text, font=font_sub)
    sub_w = bbox_sub[2] - bbox_sub[0]
    sub_x = (256 - sub_w) // 2
    draw.text((sub_x, 185), sub_text, font=font_sub, fill=(100, 116, 139, 255))
    
    out_path = os.path.join(ARTIFACT_DIR, "rs_finance_v3_stacked_white.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")
    return out_path

def create_stacked_richsmart():
    print("Generating RichSmart Variation 3...")
    raw_path = os.path.join(BASE_DIR, "richsmart_tf1.png")
    raw = Image.open(raw_path).convert("RGBA")
    
    # In richsmart_tf1.png: width 346, height 156
    # Find bounding boxes of emblem and text
    # Left emblem is roughly x: 0 to 145
    # Right text is roughly x: 165 to 346
    
    # Split alpha channels to get precise bounds
    emblem_crop = raw.crop((0, 0, 140, raw.height))
    # Autocrop transparent borders
    bbox_e = emblem_crop.getbbox()
    if bbox_e:
        emblem_tight = emblem_crop.crop(bbox_e)
    else:
        emblem_tight = emblem_crop
        
    text_crop = raw.crop((150, 0, raw.width, raw.height))
    bbox_t = text_crop.getbbox()
    if bbox_t:
        text_tight = text_crop.crop(bbox_t)
    else:
        text_tight = text_crop
        
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Emblem on top: target height ~105px
    e_aspect = emblem_tight.width / emblem_tight.height
    target_eh = 108
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_tight.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 28
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Text below: target height ~52px
    t_aspect = text_tight.width / text_tight.height
    target_th = 52
    target_tw = int(target_th * t_aspect)
    if target_tw > 200:
        target_tw = 200
        target_th = int(target_tw / t_aspect)
        
    text_res = text_tight.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    tx = (256 - target_tw) // 2
    ty = 156
    canvas.paste(text_res, (tx, ty), text_res)
    
    out_path = os.path.join(ARTIFACT_DIR, "richsmart_v3_stacked_white.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")
    return out_path

def create_stacked_axel():
    print("Generating Axel Private Markets Variation 3...")
    raw_path = os.path.join(BASE_DIR, "axel_real_official_logo.png")
    raw = Image.open(raw_path).convert("RGBA")
    
    # In axel_real_official_logo.png: width 2066, height 554
    # The ribbon mark is on the left: x: 0 to ~515
    # The wordmark "AXPM" is on the right: x: 520 to 2066
    
    emblem_crop = raw.crop((0, 0, 520, raw.height))
    bbox_e = emblem_crop.getbbox()
    if bbox_e:
        emblem_tight = emblem_crop.crop(bbox_e)
    else:
        emblem_tight = emblem_crop
        
    text_crop = raw.crop((520, 0, raw.width, raw.height))
    bbox_t = text_crop.getbbox()
    if bbox_t:
        text_tight = text_crop.crop(bbox_t)
    else:
        text_tight = text_crop
        
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Emblem on top: target height ~105px
    e_aspect = emblem_tight.width / emblem_tight.height
    target_eh = 108
    target_ew = int(target_eh * e_aspect)
    emblem_res = emblem_tight.resize((target_ew, target_eh), Image.Resampling.LANCZOS)
    
    ex = (256 - target_ew) // 2
    ey = 24
    canvas.paste(emblem_res, (ex, ey), emblem_res)
    
    # Wordmark below: target height ~44px
    t_aspect = text_tight.width / text_tight.height
    target_th = 44
    target_tw = int(target_th * t_aspect)
    if target_tw > 190:
        target_tw = 190
        target_th = int(target_tw / t_aspect)
        
    text_res = text_tight.resize((target_tw, target_th), Image.Resampling.LANCZOS)
    tx = (256 - target_tw) // 2
    ty = 146
    canvas.paste(text_res, (tx, ty), text_res)
    
    # Subtitle: "AXEL PRIVATE MARKET" in clean tracked slate font
    draw = ImageDraw.Draw(canvas)
    sub_font = None
    for font_name in ["segoeuib.ttf", "arialbd.ttf"]:
        try:
            sub_font = ImageFont.truetype(font_name, 12)
            break
        except:
            continue
    if not sub_font:
        sub_font = ImageFont.load_default()
        
    sub_text = "PRIVATE MARKET"
    bbox_sub = draw.textbbox((0, 0), sub_text, font=sub_font)
    sub_w = bbox_sub[2] - bbox_sub[0]
    sub_x = (256 - sub_w) // 2
    draw.text((sub_x, 198), sub_text, font=sub_font, fill=(100, 116, 139, 255))
    
    out_path = os.path.join(ARTIFACT_DIR, "axel_pm_v3_stacked_white.png")
    canvas.save(out_path, "PNG")
    print(f"Saved: {out_path}")
    return out_path

if __name__ == "__main__":
    create_stacked_rs_finance()
    create_stacked_richsmart()
    create_stacked_axel()
