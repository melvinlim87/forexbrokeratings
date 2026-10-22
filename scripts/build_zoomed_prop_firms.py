import os
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"

def build_ftmo():
    print("Building tight FTMO logo...")
    # Source: C:\OpenclawAISE\products\broker-reviews\broker-logos\FTMO.png (1200x630)
    raw_p = r"C:\OpenclawAISE\products\broker-reviews\broker-logos\FTMO.png"
    im = Image.open(raw_p).convert("RGBA")
    
    # Emblem is at x=[382, 512], y=[256, 374]
    # Text FTMO is at x=[512, 816], y=[256, 374]
    emblem_raw = im.crop((382, 256, 515, 374))
    text_raw = im.crop((515, 256, 816, 374))
    
    # We want FTMO on a sleek dark canvas matching FTMO's official brand #09090b
    canvas = Image.new("RGBA", (256, 256), (9, 9, 11, 255))
    
    # Resize emblem to height 142px
    e_aspect = emblem_raw.width / emblem_raw.height
    eh = 142
    ew = int(eh * e_aspect)
    res_e = emblem_raw.resize((ew, eh), Image.Resampling.LANCZOS)
    ex = (256 - ew) // 2
    ey = 12
    canvas.paste(res_e, (ex, ey), res_e)
    
    # Resize text to width 226px
    t_aspect = text_raw.width / text_raw.height
    tw = 226
    th = int(tw / t_aspect)
    res_t = text_raw.resize((tw, th), Image.Resampling.LANCZOS)
    tx = (256 - tw) // 2
    ty = 168
    canvas.paste(res_t, (tx, ty), res_t)
    
    out_p = os.path.join(ARTIFACT_DIR, "ftmo_zoomed_tight.png")
    canvas.save(out_p, "PNG")
    print(f"Saved: {out_p}")

def build_topstep():
    print("Building tight TopStep logo...")
    # Source: google favicon or Topstep content crop
    # Topstep's official square mark is available in high-res from topstep_square_test or google_fav
    fav_p = os.path.join(ARTIFACT_DIR, "google_fav_topstep.com.png")
    fav = Image.open(fav_p).convert("RGBA")
    
    # Scale square mark to 256x256 corner-to-corner!
    canvas = fav.resize((256, 256), Image.Resampling.LANCZOS)
    out_p = os.path.join(ARTIFACT_DIR, "topstep_zoomed_tight.png")
    canvas.save(out_p, "PNG")
    print(f"Saved: {out_p}")

def build_fundingpips():
    print("Building tight FundingPips logo...")
    # Official square mark from google_fav_fundingpips.com.png
    fav_p = os.path.join(ARTIFACT_DIR, "google_fav_fundingpips.com.png")
    fav = Image.open(fav_p).convert("RGBA")
    
    # Scale square mark to 256x256 corner-to-corner!
    canvas = fav.resize((256, 256), Image.Resampling.LANCZOS)
    out_p = os.path.join(ARTIFACT_DIR, "fundingpips_zoomed_tight.png")
    canvas.save(out_p, "PNG")
    print(f"Saved: {out_p}")

def build_earn2trade():
    print("Building tight Earn2Trade logo...")
    # We have e2t_left (emblem) and e2t_right (text)
    l_p = os.path.join(ARTIFACT_DIR, "e2t_left.png")
    r_p = os.path.join(ARTIFACT_DIR, "e2t_right.png")
    emblem = Image.open(l_p).convert("RGBA")
    text = Image.open(r_p).convert("RGBA")
    
    canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
    
    # Emblem height: 136px
    e_aspect = emblem.width / emblem.height
    eh = 136
    ew = int(eh * e_aspect)
    res_e = emblem.resize((ew, eh), Image.Resampling.LANCZOS)
    ex = (256 - ew) // 2
    ey = 12
    canvas.paste(res_e, (ex, ey), res_e)
    
    # Text width: 226px
    t_aspect = text.width / text.height
    tw = 226
    th = int(tw / t_aspect)
    res_t = text.resize((tw, th), Image.Resampling.LANCZOS)
    tx = (256 - tw) // 2
    ty = 160
    canvas.paste(res_t, (tx, ty), res_t)
    
    out_p = os.path.join(ARTIFACT_DIR, "earn2trade_zoomed_tight.png")
    canvas.save(out_p, "PNG")
    print(f"Saved: {out_p}")

def build_thefundedtrader():
    print("Building tight The Funded Trader logo...")
    p = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos\thefundedtrader.png"
    im = Image.open(p).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        crop = im.crop(bbox)
        # Zoom to 252 height
        scale = 252.0 / crop.height
        nw = int(crop.width * scale)
        nh = 252
        res = crop.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        ox = (256 - nw) // 2
        oy = 2
        canvas.paste(res, (ox, oy), res)
        out_p = os.path.join(ARTIFACT_DIR, "thefundedtrader_zoomed_tight.png")
        canvas.save(out_p, "PNG")
        print(f"Saved: {out_p}")

build_ftmo()
build_topstep()
build_fundingpips()
build_earn2trade()
build_thefundedtrader()
