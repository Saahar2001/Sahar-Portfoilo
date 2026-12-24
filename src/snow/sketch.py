# python sketch.py frames out : one small sheet per reel with all its pictures. It arrives long before the reel,
# so every move already runs through the right moments, only softer, until the sharp pictures are there.
import sys, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
FROM, OUT = sys.argv[1:3]
for reel, w, h in [('g', 224, 128), ('d', 224, 128), ('gm', 128, 192), ('dm', 128, 192)]:
    files = sorted(f for f in os.listdir(f'{FROM}/{reel}') if f.endswith('.webp')); n = len(files); cols = 14; rows = -(-n // cols)
    sheet = Image.new('RGB', (w * cols, h * rows))
    def small(k): return k, Image.open(f'{FROM}/{reel}/{files[k]}').convert('RGB').resize((w, h), Image.LANCZOS)
    with ThreadPoolExecutor(6) as ex:
        for k, im in ex.map(small, range(n)): sheet.paste(im, ((k % cols) * w, (k // cols) * h))
    sheet.save(f'{OUT}/{reel}s.webp', quality=34, method=6)
    print(reel, n, 'pictures', sheet.size, os.path.getsize(f'{OUT}/{reel}s.webp') // 1024, 'KB')
