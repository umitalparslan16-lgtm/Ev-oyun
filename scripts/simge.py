#!/usr/bin/env python3
"""Uygulama simgesi: lila başörtülü, taçlı Meryem'in başı, mor zemin.
  python3 scripts/simge.py  → public/icon-192.png, icon-512.png, icon-maskable-512.png
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

KOK = Path(__file__).resolve().parent.parent
G = KOK / 'public' / 'giysi'
YER = json.loads((KOK / 'src' / 'giysi-yer.json').read_text())
W, H = 1664, 2496


def meryem(adlar):
    c = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for ad in adlar:
        y = YER[ad]
        im = Image.open(G / f'{ad}.webp').convert('RGBA').resize((round(y['w'] * W), round(y['h'] * H)), Image.LANCZOS)
        c.alpha_composite(im, (round(y['x'] * W), round(y['y'] * H)))
    return c


def zemin(n, kose):
    z = Image.new('RGBA', (n, n))
    d = ImageDraw.Draw(z)
    for i in range(n):  # dikey geçiş: açık lila → mor
        t = i / n
        d.line([(0, i), (n, i)], fill=(int(214 - 80 * t), int(160 - 95 * t), int(240 - 50 * t), 255))
    # ışıltı halkası
    h = Image.new('RGBA', (n, n), (0, 0, 0, 0))
    ImageDraw.Draw(h).ellipse([n * 0.12, n * 0.1, n * 0.88, n * 0.86], fill=(255, 235, 255, 150))
    z.alpha_composite(h.filter(ImageFilter.GaussianBlur(n * 0.08)))
    if kose:
        m = Image.new('L', (n, n), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, n - 1, n - 1], radius=int(n * 0.22), fill=255)
        z.putalpha(m)
    return z


def simge(n, kose, guvenli):
    m = meryem(['govde', 'elbise-mor', 'bas-mor', 'tac'])
    kutu = (0.30 * W, 0.04 * H, 0.70 * W, 0.04 * H + 0.40 * W)  # baş ve omuzlar, kare
    bas = m.crop(tuple(int(v) for v in kutu))
    boy = int(n * guvenli)
    bas = bas.resize((boy, boy), Image.LANCZOS)
    z = zemin(n, kose)
    z.alpha_composite(bas, ((n - boy) // 2, n - boy if not kose else int(n * 0.06) + (n - boy) // 2))
    if kose:
        z.putalpha(Image.composite(z.getchannel('A'), Image.new('L', (n, n), 0), zemin(n, True).getchannel('A')))
    return z


simge(192, True, 0.95).save(KOK / 'public' / 'icon-192.png', optimize=True)
simge(512, True, 0.95).save(KOK / 'public' / 'icon-512.png', optimize=True)
simge(512, False, 0.78).save(KOK / 'public' / 'icon-maskable-512.png', optimize=True)
for f in ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']:
    print(f, (KOK / 'public' / f).stat().st_size // 1024, 'KB')
