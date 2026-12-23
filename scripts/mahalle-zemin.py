#!/usr/bin/env python3
"""Mahalle zemininin taslağı: çapraz sokaklar ve boş arsalar (yerler src/mahalle.ts ile aynı).

  python3 scripts/mahalle-zemin.py   → model-kaynak/harita/zemin-taslak.png

Taslak ElevenLabs'te (Nano Banana 3, 3:2, 4K) bina çizimlerinin tarzında boyatıldı → model-kaynak/harita/zemin.jpg;
scripts/harita-resim.py onu public/harita/zemin.webp yapar. Plan değişirse ikisi birlikte yenilenmeli.
"""
from pathlib import Path

from PIL import Image, ImageDraw

W, H, S = 1500, 1000, 2
DX, DY, X0, Y0 = 232, 117, 170, 200
CIKTI = Path(__file__).resolve().parent.parent / 'model-kaynak' / 'harita' / 'zemin-taslak.png'


def baklava(d, cx, cy, k, renk):
    a, b = DX * k, DY * k
    d.polygon([((cx - a) * S, cy * S), (cx * S, (cy - b) * S), ((cx + a) * S, cy * S), (cx * S, (cy + b) * S)], fill=renk)


if __name__ == '__main__':
    im = Image.new('RGB', (W * S, H * S), (238, 214, 196))  # sokak
    d = ImageDraw.Draw(im)
    for c in range(-2, 9):
        for r in range(-3, 10):
            if (c + r) % 2:
                continue
            x, y = X0 + c * DX, Y0 + r * DY
            dis = not (0 <= c <= 5 and 0 <= r <= 6)  # çevredeki koru
            baklava(d, x, y, 0.80, (250, 240, 226))  # bordür
            baklava(d, x, y, 0.72, (120, 186, 92) if dis else (141, 203, 104))
            if not dis:
                baklava(d, x, y, 0.47, (160, 216, 120))  # binanın yeri
    im.save(CIKTI)
