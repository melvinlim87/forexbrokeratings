import os
from PIL import Image

DEST_DIRS = [
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos",
    r"C:\Users\melvi\Downloads\Prop Firm CRM\project\dist\logos",
    r"C:\Users\melvi\Downloads\AI Saas CRM\project\public\logos",
    r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\public\logos",
]

# DEGIRO: solid brand blue #009fdf (0, 159, 223) badge with bold white wordmark
im_deg = Image.open(os.path.join(DEST_DIRS[0], "degiro.png")).convert("RGBA")
bbox = im_deg.getbbox()
if bbox:
    crop = im_deg.crop(bbox)
    scale = 236.0 / crop.width
    nw = int(crop.width * scale)
    nh = int(crop.height * scale)
    res = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (256, 256), (0, 159, 223, 255))
    ox = (256 - nw) // 2
    oy = (256 - nh) // 2
    canvas.paste(res, (ox, oy), res)
    for d in DEST_DIRS:
        canvas.save(os.path.join(d, "degiro.png"), "PNG")
    print(f"Updated DEGIRO solid badge: {nw}x{nh} on #009fdf")
