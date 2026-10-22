import os, shutil
from PIL import Image

ARTIFACT_DIR = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197"
BASE_DIR = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings"
DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

raw_p = os.path.join(BASE_DIR, "richsmart_tf1.png")
raw = Image.open(raw_p).convert("RGBA")

emblem = raw.crop((1, 1, 125, 151))
text = raw.crop((165, 36, 329, 129))

canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))

# Target: emblem height 126px
eh = 126
ew = int(eh * (emblem.width / emblem.height))
res_e = emblem.resize((ew, eh), Image.Resampling.LANCZOS)
ex = (256 - ew) // 2
ey = 10
canvas.paste(res_e, (ex, ey), res_e)

# Target: text height 82px
th = 82
tw = int(th * (text.width / text.height))
res_t = text.resize((tw, th), Image.Resampling.LANCZOS)
tx = (256 - tw) // 2
ty = ey + eh + 14
canvas.paste(res_t, (tx, ty), res_t)

out_p = os.path.join(ARTIFACT_DIR, "richsmart_v3_zoomed_tight.png")
canvas.save(out_p, "PNG")

for d in DEST_DIRS:
    shutil.copy2(out_p, os.path.join(d, "richsmart.png"))

print(f"RichSmart perfected: emblem={ew}x{eh}, text={tw}x{th}, total_h={eh+14+th}")
