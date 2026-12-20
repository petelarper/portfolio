"""Make a small copy of each photo in images/web for the gallery grid.

The full-size file is still used for the featured photo and the viewer.
"""
from pathlib import Path
from PIL import Image

SOURCE = Path('images/web')
THUMBS = Path('images/thumb')
WIDTH = 1000

THUMBS.mkdir(exist_ok=True)
for photo in sorted(SOURCE.iterdir()):
    if photo.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp'}:
        continue
    thumb = THUMBS / f'{photo.stem}.webp'
    if thumb.exists() and thumb.stat().st_mtime >= photo.stat().st_mtime:
        continue
    with Image.open(photo) as image:
        image = image.convert('RGB')
        if image.width > WIDTH:
            image = image.resize((WIDTH, round(image.height * WIDTH / image.width)), Image.LANCZOS)
        image.save(thumb, 'WEBP', quality=80, method=6)
    print(f'{photo} -> {thumb}')
