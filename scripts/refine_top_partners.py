import os
from PIL import Image

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

# 1. FundingPips: Crop the inner 182x182 emblem from fundingpips.png and zoom to 252x252
fp_path = os.path.join(DEST_DIRS[0], "fundingpips.png")
im_fp = Image.open(fp_path).convert("RGBA")
# find bounding box where diff from background is noticeable
c_bg = im_fp.getpixel((0, 0))[:3]
# scan content
w, h = im_fp.size
min_x, min_y, max_x, max_y = w, h, 0, 0
for x in range(w):
    for y in range(h):
        px = im_fp.getpixel((x, y))[:3]
        if max(abs(px[i] - c_bg[i]) for i in range(3)) > 30:
            min_x = min(min_x, x)
            min_y = min(min_y, y)
            max_x = max(max_x, x)
            max_y = max(max_y, y)

if max_x > min_x and max_y > min_y:
    crop_fp = im_fp.crop((min_x, min_y, max_x, max_y))
    scale = 248.0 / max(crop_fp.width, crop_fp.height)
    nw = int(crop_fp.width * scale)
    nh = int(crop_fp.height * scale)
    res_fp = crop_fp.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas_fp = Image.new("RGBA", (256, 256), c_bg + (255,))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas_fp.paste(res_fp, (ox, oy), res_fp)
    for d in DEST_DIRS:
        canvas_fp.save(os.path.join(d, "fundingpips.png"), "PNG")
    print(f"Refined FundingPips to {nw}x{nh} on brand bg")

# 2. TopStep: Crop the inner shield/steps emblem from topstep.png and zoom to 248x248
ts_path = os.path.join(DEST_DIRS[0], "topstep.png")
im_ts = Image.open(ts_path).convert("RGBA")
c_bg = im_ts.getpixel((0, 0))[:3]
min_x, min_y, max_x, max_y = w, h, 0, 0
for x in range(w):
    for y in range(h):
        px = im_ts.getpixel((x, y))[:3]
        if max(abs(px[i] - c_bg[i]) for i in range(3)) > 30:
            min_x = min(min_x, x)
            min_y = min(min_y, y)
            max_x = max(max_x, x)
            max_y = max(max_y, y)

if max_x > min_x and max_y > min_y:
    crop_ts = im_ts.crop((min_x, min_y, max_x, max_y))
    scale = 248.0 / max(crop_ts.width, crop_ts.height)
    nw = int(crop_ts.width * scale)
    nh = int(crop_ts.height * scale)
    res_ts = crop_ts.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas_ts = Image.new("RGBA", (256, 256), c_bg + (255,))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas_ts.paste(res_ts, (ox, oy), res_ts)
    for d in DEST_DIRS:
        canvas_ts.save(os.path.join(d, "topstep.png"), "PNG")
    print(f"Refined TopStep to {nw}x{nh} on brand bg")

# 3. The5ers: Zoom to fill 252x252
t5_path = os.path.join(DEST_DIRS[0], "the5ers.png")
im_t5 = Image.open(t5_path).convert("RGBA")
bbox = im_t5.getbbox()
if bbox:
    crop_t5 = im_t5.crop(bbox)
    scale = 252.0 / crop_t5.height # scale by height so it fills vertical
    nw = min(252, int(crop_t5.width * scale))
    nh = int(crop_t5.height * scale)
    res_t5 = crop_t5.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas_t5 = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas_t5.paste(res_t5, (ox, oy), res_t5)
    for d in DEST_DIRS:
        canvas_t5.save(os.path.join(d, "the5ers.png"), "PNG")
    print(f"Refined The5ers to {nw}x{nh}")

# 4. PipFarm: Zoom to fill 252x252
pf_path = os.path.join(DEST_DIRS[0], "pipfarm.png")
im_pf = Image.open(pf_path).convert("RGBA")
bbox = im_pf.getbbox()
if bbox:
    crop_pf = im_pf.crop(bbox)
    scale = 252.0 / crop_pf.height
    nw = min(252, int(crop_pf.width * scale))
    nh = int(crop_pf.height * scale)
    res_pf = crop_pf.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas_pf = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas_pf.paste(res_pf, (ox, oy), res_pf)
    for d in DEST_DIRS:
        canvas_pf.save(os.path.join(d, "pipfarm.png"), "PNG")
    print(f"Refined PipFarm to {nw}x{nh}")

# 5. Bespoke Funding: Zoom to fill 252x252
bf_path = os.path.join(DEST_DIRS[0], "bespoke-funding.png")
im_bf = Image.open(bf_path).convert("RGBA")
c_bg = im_bf.getpixel((0, 0))[:3]
min_x, min_y, max_x, max_y = w, h, 0, 0
for x in range(w):
    for y in range(h):
        px = im_bf.getpixel((x, y))[:3]
        if max(abs(px[i] - c_bg[i]) for i in range(3)) > 30:
            min_x = min(min_x, x)
            min_y = min(min_y, y)
            max_x = max(max_x, x)
            max_y = max(max_y, y)

if max_x > min_x and max_y > min_y:
    crop_bf = im_bf.crop((min_x, min_y, max_x, max_y))
    scale = 250.0 / crop_bf.width
    nw = int(crop_bf.width * scale)
    nh = int(crop_bf.height * scale)
    res_bf = crop_bf.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas_bf = Image.new("RGBA", (256, 256), c_bg + (255,))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas_bf.paste(res_bf, (ox, oy), res_bf)
    for d in DEST_DIRS:
        canvas_bf.save(os.path.join(d, "bespoke-funding.png"), "PNG")
    print(f"Refined Bespoke Funding to {nw}x{nh}")

# 6. 1market: fetch square favicon or app icon
try:
    import urllib.request, io
    req = urllib.request.Request("https://www.google.com/s2/favicons?domain=1market.com&sz=128", headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req, timeout=4) as r:
        im_1m = Image.open(io.BytesIO(r.read())).convert("RGBA")
        bbox_1m = im_1m.getbbox()
        if bbox_1m:
            crop_1m = im_1m.crop(bbox_1m)
            scale = 252.0 / max(crop_1m.width, crop_1m.height)
            nw = int(crop_1m.width * scale)
            nh = int(crop_1m.height * scale)
            res_1m = crop_1m.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas_1m = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
            ox = (256 - nw) // 2
            oy = (256 - nh) // 2
            canvas_1m.paste(res_1m, (ox, oy), res_1m)
            for d in DEST_DIRS:
                canvas_1m.save(os.path.join(d, "1market.png"), "PNG")
            print(f"Refined 1market square icon to {nw}x{nh}")
except Exception as e:
    print(f"1market error: {e}")
