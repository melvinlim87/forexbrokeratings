"""Right-sized logos: for every raster in public/logos writes public/logos/sm/<file>.webp (128 px box, WebP) and
public/logos/sm/<file> (same format as the original, 128 px box) as the fallback. Originals are never touched.
SVGs are already small and are not copied. Uses Pillow only (no new dependencies).

    python scripts/make-small-logos.py [site folder]      (default: current folder)

Safe to re-run: files whose small copy is newer than the original are skipped.
"""
import os
import sys
from PIL import Image

BOX = 128
root = sys.argv[1] if len(sys.argv) > 1 else '.'
src = os.path.join(root, 'public', 'logos')
dst = os.path.join(src, 'sm')
os.makedirs(dst, exist_ok=True)
before = after = n = skipped = 0
for name in sorted(os.listdir(src)):
    p = os.path.join(src, name)
    ext = os.path.splitext(name)[1].lower()
    if not os.path.isfile(p) or ext not in ('.png', '.jpg', '.jpeg'):
        continue
    out_fallback = os.path.join(dst, name)
    out_webp = os.path.join(dst, name + '.webp')
    if os.path.exists(out_webp) and os.path.exists(out_fallback) and os.path.getmtime(out_webp) >= os.path.getmtime(p):
        skipped += 1
        continue
    try:
        im = Image.open(p)
        im.load()
        if im.width > BOX or im.height > BOX:
            im.thumbnail((BOX, BOX), Image.LANCZOS)
        if ext == '.png':
            im = im.convert('RGBA') if im.mode in ('P', 'LA', 'RGBA', 'PA') or 'transparency' in im.info else im.convert('RGB')
            im.save(out_fallback, optimize=True)
        else:
            im.convert('RGB').save(out_fallback, quality=85, optimize=True)
        im.save(out_webp, 'WEBP', quality=82, method=6)
    except Exception as e:  # unreadable or truncated file: leave it out, the component falls back to the original
        print('skip', name, e)
        continue
    n += 1
    before += os.path.getsize(p)
    after += os.path.getsize(out_webp)
print(f'{n} logos made, {skipped} already up to date; originals {before // 1024} KB -> WebP {after // 1024} KB')
tot = sum(os.path.getsize(os.path.join(dst, f)) for f in os.listdir(dst))
print(f'sm folder total {tot // 1024} KB')
