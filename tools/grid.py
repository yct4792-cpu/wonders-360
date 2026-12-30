import sys, glob
from PIL import Image, ImageDraw
ids, out = sys.argv[1].split(','), sys.argv[2]
cols = 4; rows = (len(ids) + cols - 1) // cols
o = Image.new('RGB', (cols * 486, rows * 336), (255, 0, 255))
for n, i in enumerate(ids):
    im = Image.open(f'build/{i}.jpg').resize((480, 330)); ImageDraw.Draw(im).text((8, 8), i, fill=(255, 0, 0)); o.paste(im, ((n % cols) * 486, (n // cols) * 336))
o.save(out, quality=82)
