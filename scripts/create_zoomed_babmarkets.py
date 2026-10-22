import os
from PIL import Image

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
raw_path = os.path.join(ARTIFACT_DIR, "babmarkets_real_raw.png")
raw = Image.open(raw_path).convert("RGBA")

# Extract emblem & text using tight bboxes
emblem_crop = raw.crop((0, 18, 126, 197))
text_crop = raw.crop((155, 19, 567, 183))

# Or use babmarkets_real_favicon.png for highest resolution emblem
fav_path = os.path.join(ARTIFACT_DIR, "babmarkets_real_favicon.png")
fav = Image.open(fav_path).convert("RGBA")
bbox_f = fav.getbbox()
if bbox_f:
    fav_crop = fav.crop(bbox_f)
else:
    fav_crop = fav

canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))

# Resize emblem: height = 138px
e_aspect = fav_crop.width / fav_crop.height
e_h = 136
e_w = int(e_h * e_aspect)
emblem_res = fav_crop.resize((e_w, e_h), Image.Resampling.LANCZOS)
ex = (256 - e_w) // 2
ey = 10
canvas.paste(emblem_res, (ex, ey), emblem_res)

# Resize text: width = 224px
t_aspect = text_crop.width / text_crop.height
t_w = 224
t_h = int(t_w / t_aspect)
text_res = text_crop.resize((t_w, t_h), Image.Resampling.LANCZOS)
tx = (256 - t_w) // 2
ty = 154
canvas.paste(text_res, (tx, ty), text_res)

out_path = os.path.join(ARTIFACT_DIR, "babmarkets_v3_zoomed_tight.png")
canvas.save(out_path, "PNG")
print(f"Saved: {out_path}")
