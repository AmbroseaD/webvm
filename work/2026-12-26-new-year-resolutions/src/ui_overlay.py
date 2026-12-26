"""Shorts UI-overlay check frame: still from the Short + the real UI zones marked in red.
python ui_overlay.py <still.jpg> <out.png>
Zones: top 12% (header, y 0-230), bottom 18% (title/channel, y 1574-1920), right rail (x > 918, y 960-1574).
"""
import sys
from PIL import Image, ImageDraw
im = Image.open(sys.argv[1]).convert('RGBA')
W, H = im.size
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
RED = (240, 64, 63, 170); EDGE = (255, 90, 80, 255)
zones = [(0, 0, W, int(H * 0.12)), (0, int(H * 0.82), W, H), (int(W * 0.85), H // 2, W, int(H * 0.82))]
for z in zones: d.rectangle(z, fill=RED, outline=EDGE, width=3)
Image.alpha_composite(im, ov).convert('RGB').save(sys.argv[2])
print(sys.argv[2])
