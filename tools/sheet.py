import sys
from PIL import Image
names, out = sys.argv[1:-1], sys.argv[-1]
im = [Image.open(n).convert('RGB') for n in names]
w, h = im[0].size
cols = min(4, len(im)); rows = (len(im) + cols - 1) // cols
o = Image.new('RGB', (cols * (w + 8), rows * (h + 8)), (255, 0, 255))
for i, m in enumerate(im): o.paste(m, ((i % cols) * (w + 8), (i // cols) * (h + 8)))
o.save(out, quality=85)
