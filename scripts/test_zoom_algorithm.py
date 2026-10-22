import os
from PIL import Image

def zoom_image(img_path, out_path, target_box=236):
    im = Image.open(img_path).convert("RGBA")
    w, h = im.size
    
    # 1. Check if image has significant transparency
    # Sample alpha channel
    alpha = im.split()[-1]
    extrema = alpha.getextrema()
    is_transparent = extrema[0] < 200
    
    if is_transparent:
        # Transparent background
        bbox = im.getbbox()
        if not bbox:
            return False
        content = im.crop(bbox)
        cw, ch = content.size
        scale = min(target_box / cw, target_box / ch)
        if scale <= 1.02:
            return False # Already filled
        new_w = int(cw * scale)
        new_h = int(ch * scale)
        resized = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        ox = (256 - new_w) // 2
        oy = (256 - new_h) // 2
        canvas.paste(resized, (ox, oy), resized)
        canvas.save(out_path, "PNG")
        return True
    else:
        # Solid background (e.g. white or dark)
        # Sample corners
        c1 = im.getpixel((0, 0))[:3]
        c2 = im.getpixel((w - 1, 0))[:3]
        c3 = im.getpixel((0, h - 1))[:3]
        c4 = im.getpixel((w - 1, h - 1))[:3]
        
        # Check if corners are uniform
        def color_dist(a, b):
            return sum(abs(x - y) for x, y in zip(a, b))
            
        if color_dist(c1, c2) < 30 and color_dist(c1, c3) < 30 and color_dist(c1, c4) < 30:
            bg_color = c1
            # Find content bbox
            min_x, min_y, max_x, max_y = w, h, 0, 0
            for x in range(0, w, 2):
                for y in range(0, h, 2):
                    px = im.getpixel((x, y))[:3]
                    if color_dist(px, bg_color) > 25:
                        min_x = min(min_x, x)
                        min_y = min(min_y, y)
                        max_x = max(max_x, x)
                        max_y = max(max_y, y)
            if max_x <= min_x or max_y <= min_y:
                return False
                
            content = im.crop((min_x, min_y, max_x, max_y))
            cw, ch = content.size
            scale = min(target_box / cw, target_box / ch)
            if scale <= 1.02:
                return False
            new_w = int(cw * scale)
            new_h = int(ch * scale)
            resized = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (256, 256), bg_color + (255,))
            ox = (256 - new_w) // 2
            oy = (256 - new_h) // 2
            canvas.paste(resized, (ox, oy), resized)
            canvas.save(out_path, "PNG")
            return True
    return False

# Test on BAB Markets, FTMO, FundingPips, Topstep
test_logos = ["babmarkets.png", "ftmo.png", "fundingpips.png", "topstep.png", "rs-finance.png", "richsmart.png", "axel-private-markets.png"]
logo_dir = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"
out_dir = r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\zoomed_test"
os.makedirs(out_dir, exist_ok=True)

for name in test_logos:
    src = os.path.join(logo_dir, name)
    dst = os.path.join(out_dir, name)
    res = zoom_image(src, dst, target_box=238)
    print(f"Zoomed {name}: result={res}")
