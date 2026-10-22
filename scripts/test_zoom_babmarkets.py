from PIL import Image

# Open current babmarkets_v3_stacked_white.png
src_path = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197\babmarkets_v3_stacked_white.png"
im = Image.open(src_path).convert("RGBA")

# Find bounding box of content (non-white pixels)
min_x, min_y, max_x, max_y = 256, 256, 0, 0
for x in range(im.width):
    for y in range(im.height):
        r, g, b, a = im.getpixel((x, y))
        if r < 248 or g < 248 or b < 248:
            min_x = min(min_x, x)
            min_y = min(min_y, y)
            max_x = max(max_x, x)
            max_y = max(max_y, y)

print(f"Content bbox: ({min_x}, {min_y}, {max_x}, {max_y})")
content = im.crop((min_x, min_y, max_x, max_y))
cw, ch = content.size
print(f"Content size: {cw} x {ch}")

# Now we want this content to fill up almost the entire 256x256 image (e.g. 238x238 box, minimal 9px padding)
target_box = 236
scale = min(target_box / cw, target_box / ch)
new_w = int(cw * scale)
new_h = int(ch * scale)
print(f"New scaled size: {new_w} x {new_h}")

content_resized = content.resize((new_w, new_h), Image.Resampling.LANCZOS)

# Create new 256x256 white canvas
canvas = Image.new("RGBA", (256, 256), (255, 255, 255, 255))
offset_x = (256 - new_w) // 2
offset_y = (256 - new_h) // 2
canvas.paste(content_resized, (offset_x, offset_y), content_resized)

out_path = r"C:\Users\melvi\.gemini\antigravity-ide\brain\c739a92f-06c8-464c-9b57-b0bd90f55197\babmarkets_v3_zoomed.png"
canvas.save(out_path, "PNG")
print(f"Saved zoomed logo to: {out_path}")
