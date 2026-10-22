import os
from PIL import Image

def zoom_single_logo(im, target_dim=240):
    w, h = im.size
    
    # Check alpha
    alpha = im.split()[-1]
    extrema = alpha.getextrema()
    has_transparency = extrema[0] < 220
    
    if has_transparency:
        bbox = im.getbbox()
        if not bbox:
            return None
        content = im.crop(bbox)
        cw, ch = content.size
        scale = min(target_dim / cw, target_dim / ch)
        if scale <= 1.04:
            return None # Already tight
        new_w = max(1, int(cw * scale))
        new_h = max(1, int(ch * scale))
        res = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
        ox = (256 - new_w) // 2
        oy = (256 - new_h) // 2
        canvas.paste(res, (ox, oy), res)
        return canvas
    else:
        # Solid background
        c1 = im.getpixel((0, 0))[:3]
        c2 = im.getpixel((w - 1, 0))[:3]
        c3 = im.getpixel((0, h - 1))[:3]
        c4 = im.getpixel((w - 1, h - 1))[:3]
        
        def diff(a, b):
            return max(abs(x - y) for x, y in zip(a, b))
            
        if diff(c1, c2) < 25 and diff(c1, c3) < 25 and diff(c1, c4) < 25:
            bg = c1
            min_x, min_y, max_x, max_y = w, h, 0, 0
            # Scan in steps
            for x in range(0, w):
                for y in range(0, h):
                    px = im.getpixel((x, y))[:3]
                    if diff(px, bg) > 20:
                        min_x = min(min_x, x)
                        min_y = min(min_y, y)
                        max_x = max(max_x, x)
                        max_y = max(max_y, y)
            if max_x <= min_x or max_y <= min_y:
                return None
            content = im.crop((min_x, min_y, max_x, max_y))
            cw, ch = content.size
            scale = min(target_dim / cw, target_dim / ch)
            if scale <= 1.04:
                return None
            new_w = max(1, int(cw * scale))
            new_h = max(1, int(ch * scale))
            res = content.resize((new_w, new_h), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (256, 256), bg + (255,))
            ox = (256 - new_w) // 2
            oy = (256 - new_h) // 2
            canvas.paste(res, (ox, oy), res)
            return canvas
            
    return None

test_dir = r"C:\Users\melvi\Downloads\Prop Firm CRM\project\public\logos"
samples = ['ftmo.png', 'topstep.png', 'fundingpips.png', 'the5ers.png', 'e8-markets.png']
for s in samples:
    p = os.path.join(test_dir, s)
    if os.path.exists(p):
        im = Image.open(p).convert("RGBA")
        res = zoom_single_logo(im, target_dim=240)
        print(f"Sample {s}: zoomed={res is not None}")
        if res:
            res.save(os.path.join(r"C:\OpenclawAISE\Forex Brokers\forexbrokeratings\zoomed_test", s), "PNG")
