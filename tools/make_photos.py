"""Draws the palm-frond shadow on the opening page.
Usage: python3 tools/make_photos.py   (needs Pillow)"""
import math, random, os
from PIL import Image, ImageDraw, ImageFilter
random.seed(11)
os.makedirs('assets/photos', exist_ok=True)

def frond(d, x, y, angle, length, fill, leaves=26, droop=0.35):
    """A coconut palm frond: curved spine with tapering leaflets."""
    pts = []; a = angle; px, py = x, y
    for i in range(leaves):
        a += droop / leaves
        px += math.cos(a) * length / leaves; py += math.sin(a) * length / leaves
        pts.append((px, py, a))
    d.line([(x, y)] + [(p[0], p[1]) for p in pts], fill=fill, width=max(2, int(length/90)))
    for i, (px, py, a) in enumerate(pts):
        ll = length * 0.34 * math.sin(math.pi * (i+2) / (leaves+3))
        for side in (-1, 1):
            b = a + side * random.uniform(0.55, 0.8)
            tip = (px + math.cos(b)*ll, py + math.sin(b)*ll + ll*0.12)
            w = length / 70
            d.polygon([(px - math.cos(a)*w, py - math.sin(a)*w), tip, (px + math.cos(a)*w, py + math.sin(a)*w)], fill=fill)

# transparent frond shadow that sways over the opening screen
sh = Image.new('RGBA', (1400, 1400), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
for ang, ln in ((1.75, 1150), (2.2, 1250), (2.7, 1000), (1.3, 800)):
    frond(d, 1330, 40, ang, ln, (70, 66, 40, 255), 34, 0.3)
sh = sh.filter(ImageFilter.GaussianBlur(9)).resize((900, 900))
sh.save('assets/photos/frond.png', optimize=True)
