"""Make web-sized copies of the original photos.

For every photo in originals/photos/ that doesn't have web copies yet, this writes:
  assets/images/<name>.jpg      1600px on the long edge  (lightbox, large screens)
  assets/images/<name>-sm.jpg   800px on the long edge   (grids, phones)

Run from the repo root:   python tools/web_images.py
Needs Pillow:             python -m pip install Pillow
"""
from pathlib import Path
from PIL import Image, ImageOps

ORIGINALS = Path("originals/photos")
WEB = Path("assets/images")
SIZES = {"": 1600, "-sm": 800}  # file suffix -> longest edge in pixels

made = 0
for original in sorted(ORIGINALS.glob("*.jpg")):
    for suffix, edge in SIZES.items():
        out = WEB / f"{original.stem}{suffix}.jpg"
        if out.exists():
            continue
        # exif_transpose applies the phone's rotation flag; without it portrait shots come out sideways
        photo = ImageOps.exif_transpose(Image.open(original)).convert("RGB")
        photo.thumbnail((edge, edge), Image.LANCZOS)
        # quality 78 keeps photos sharp at roughly 150-300 KB each
        photo.save(out, quality=78, optimize=True, progressive=True)
        print("made", out)
        made += 1

print(f"done: {made} new file(s)")
