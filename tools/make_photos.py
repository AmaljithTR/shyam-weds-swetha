"""Generates soft-focus placeholder images. Replace them with real photographs.
Usage: python3 tools/make_photos.py   (needs Pillow, numpy)"""
import numpy as np, math, random, os
from PIL import Image, ImageDraw, ImageFilter
random.seed(11); rng = np.random.default_rng(11)
os.makedirs('assets/photos', exist_ok=True)
W, H = 900, 1200

def grad(stops, w=W, h=H):
    ys = np.linspace(0, 1, h); pos = [p for p, _ in stops]
    col = np.stack([np.interp(ys, pos, [c[i] for _, c in stops]) for i in range(3)], 1)
    return Image.fromarray(np.repeat(col[:, None, :], w, 1).astype(np.uint8), 'RGB').convert('RGBA')

def layer(img, draw, blur=0):
    l = Image.new('RGBA', img.size, (0, 0, 0, 0)); draw(ImageDraw.Draw(l))
    return Image.alpha_composite(img, l.filter(ImageFilter.GaussianBlur(blur)) if blur else l)

def bokeh(img, n, colour, rmin, rmax, alpha, blur, box=(0, 0, 1, 1)):
    for _ in range(n):
        x = random.uniform(box[0], box[2]) * img.width; y = random.uniform(box[1], box[3]) * img.height
        r = random.uniform(rmin, rmax)
        img = layer(img, lambda d: d.ellipse([x-r, y-r, x+r, y+r], fill=colour + (random.randint(*alpha),)), blur)
    return img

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

def finish(img, name):
    a = np.asarray(img.convert('RGB')).astype(float)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    v = 1 - 0.22 * (((xx/a.shape[1]-.5)**2 + (yy/a.shape[0]-.5)**2) * 2) ** 1.3
    a = a * v[..., None] + rng.normal(0, 5, a.shape[:2])[..., None]
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'assets/photos/{name}.jpg', quality=82)

# transparent frond shadow that sways over the opening screen
sh = Image.new('RGBA', (1400, 1400), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
for ang, ln in ((1.75, 1150), (2.2, 1250), (2.7, 1000), (1.3, 800)):
    frond(d, 1330, 40, ang, ln, (70, 66, 40, 255), 34, 0.3)
sh = sh.filter(ImageFilter.GaussianBlur(9)).resize((900, 900))
sh.save('assets/photos/frond.png', optimize=True)

# misty backwater
img = grad([(0, (196, 204, 200)), (.45, (236, 222, 196)), (.55, (170, 180, 170)), (1, (52, 74, 70))])
img = layer(img, lambda d: d.ellipse([520, 300, 660, 440], fill=(255, 246, 220, 255)), 18)
for base, col, bl, n in ((620, (130, 146, 134, 255), 7, 14), (665, (66, 88, 74, 255), 3, 8)):
    def shore(d):
        d.polygon([(0, base)] + [(x, base - 25 - 22*math.sin(x/90 + base)) for x in range(0, 901, 30)] + [(900, base), (900, base+12), (0, base+12)], fill=col)
        for _ in range(n):
            x = random.choice([random.uniform(0, 330), random.uniform(690, 900)]); top = base - random.uniform(80, 230)
            d.line([(x, base), (x+8, top)], fill=col, width=6)
            for k in range(7): frond(d, x+8, top, -math.pi + k*math.pi/6 - .1, random.uniform(55, 90), col, 10, .5 if k > 3 else -.5)
    img = layer(img, shore, bl)
for _ in range(160):
    y = random.uniform(690, 1180); x = random.gauss(590, 40 + (y-690)*.5); w = random.uniform(10, 60)
    img = layer(img, lambda d: d.rectangle([x-w, y, x+w, y+3], fill=(255, 240, 205, random.randint(30, 110))), 1)
img = layer(img, lambda d: d.polygon([(190, 850), (270, 878), (430, 878), (520, 846), (460, 896), (250, 898)], fill=(34, 44, 40, 255)), 2)
finish(img, 'backwater')

# lamp light
img = grad([(0, (24, 20, 16)), (1, (52, 36, 20))])
img = bokeh(img, 46, (255, 176, 70), 14, 62, (25, 100), 7, (0, 0, 1, .8))
img = layer(img, lambda d: d.ellipse([250, 500, 650, 900], fill=(255, 160, 50, 150)), 90)
img = layer(img, lambda d: d.polygon([(450, 560), (492, 660), (498, 725), (450, 772), (402, 725), (408, 660)], fill=(255, 200, 92, 255)), 12)
img = layer(img, lambda d: d.ellipse([425, 665, 475, 755], fill=(255, 250, 225, 255)), 10)
img = layer(img, lambda d: d.chord([230, 650, 670, 890], 0, 180, fill=(176, 126, 48, 255)), 4)
finish(img, 'lamp')

# jasmine
img = grad([(0, (44, 70, 52)), (1, (20, 38, 28))])
img = bokeh(img, 30, (150, 190, 130), 30, 110, (20, 70), 22)
def bloom(img, x, y, r, blur):
    rot = random.uniform(0, 6.28)
    def f(d):
        for k in range(7):
            a = rot + k*6.283/7
            pts = [(x, y), (x+math.cos(a-.34)*r*.7, y+math.sin(a-.34)*r*.7), (x+math.cos(a)*r, y+math.sin(a)*r), (x+math.cos(a+.34)*r*.7, y+math.sin(a+.34)*r*.7)]
            d.polygon(pts, fill=(250 - k*3, 247 - k*3, 235 - k*3, 255))
        d.ellipse([x-r*.13, y-r*.13, x+r*.13, y+r*.13], fill=(226, 196, 96, 255))
    return layer(img, f, blur)
for blur, n, r in ((14, 14, 70), (6, 12, 80), (1, 11, 105)):
    for i in range(n):
        t = i / n
        img = bloom(img, 100 + t*720 + random.uniform(-90, 90), 980 - t*760 + random.uniform(-130, 130), r*random.uniform(.7, 1.1), blur)
finish(img, 'jasmine')

# couple placeholders: handloom with a zari border (white for him, wine silk for her)
def fabric(name, top, bottom, mirror=False):
    img = grad([(0, top), (1, bottom)])
    def band(d):
        for x0, w in ((520, 170), (712, 18), (746, 8)):
            d.polygon([(x0, 0), (x0+w, 0), (x0+w-210, H), (x0-210, H)], fill=(178, 138, 60, 255))
        for i in range(-H, H, 14):
            d.line([(520 - i*.175, i), (690 - i*.175, i)], fill=(222, 190, 112, 150), width=3)
    img = layer(img, band, 1)
    for x in (120, 330, 610, 840):
        img = layer(img, lambda d: d.polygon([(x, 0), (x+90, 0), (x-130, H), (x-230, H)], fill=(60, 40, 20, 70)), 38)
        img = layer(img, lambda d: d.polygon([(x+110, 0), (x+160, 0), (x-70, H), (x-120, H)], fill=(255, 250, 230, 60)), 30)
    weave = np.asarray(img.convert('RGB')).astype(float) + (rng.normal(0, 6, (H, 1, 1)) + rng.normal(0, 5, (1, W, 1)))
    out = Image.fromarray(weave.clip(0, 255).astype(np.uint8))
    finish(out.transpose(Image.FLIP_LEFT_RIGHT) if mirror else out, name)

fabric('groom', (240, 234, 216), (224, 214, 188))
fabric('bride', (126, 34, 48), (84, 18, 32), mirror=True)
fabric('kasavu', (232, 226, 208), (206, 194, 164), mirror=True)
