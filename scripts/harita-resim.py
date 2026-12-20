#!/usr/bin/env python3
"""Harita ve durak resimlerini oyuna hazırlar (kaynak: model-kaynak/harita/, ElevenLabs Nano Banana 3).

  python3 scripts/harita-resim.py

- bina-<ad>.jpg: gri (#D9D9D9) arka plan silinir, kırpılır → public/harita/<ad>.webp (480 px)
- ic-<ad>.jpg: iç mekân → public/ic/<ad>.webp (832x1248)
- ikon-1..5.jpg: 3x4 edep resimleri (mor çerçeveli) → public/edep/a1..a12, b, c, d, e (240 px)
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

KOK = Path(__file__).resolve().parent.parent
KAY = KOK / 'model-kaynak' / 'harita'
sys.path.insert(0, str(KOK / 'scripts'))
import importlib.util
spec = importlib.util.spec_from_file_location('katman', KOK / 'scripts' / 'katman.py')
katman = importlib.util.module_from_spec(spec)
spec.loader.exec_module(katman)


def bina(ad):
    img = np.asarray(Image.open(KAY / f'bina-{ad}.jpg').convert('RGB'), np.float32)
    renk, a = katman.arka_alfa(img, 5.0, 30.0)
    ys, xs = np.nonzero(a > 0.02)
    y1, y2, x1, x2 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([renk, a * 255]).astype(np.uint8)[y1:y2, x1:x2]
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((480, round(im.height * 480 / im.width)), Image.LANCZOS)
    im.save(KOK / 'public' / 'harita' / f'{ad}.webp', quality=86, method=6)
    print(ad, im.size, (KOK / 'public' / 'harita' / f'{ad}.webp').stat().st_size // 1024, 'KB')


def ic(ad):
    im = Image.open(KAY / f'ic-{ad}.jpg').convert('RGB').resize((832, 1248), Image.LANCZOS)
    im.save(KOK / 'public' / 'ic' / f'{ad}.webp', quality=80, method=6)
    print('ic', ad, (KOK / 'public' / 'ic' / f'{ad}.webp').stat().st_size // 1024, 'KB')


def ikon(dosya, harf):
    img = np.asarray(Image.open(KAY / dosya).convert('RGB'), np.int16)
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    def kutular(m):
        dolu = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=3))
        lab, n = ndi.label(dolu)
        return [s for s in ndi.find_objects(lab) if (s[0].stop - s[0].start) > 300 and (s[1].stop - s[1].start) > 300]

    kutu = kutular((b - g > 25) & (r - g > 10) & (b > 150))  # lila çerçeve
    if len(kutu) != 12:  # çerçeve pembeye kaçmışsa: kartlar beyaz aralıklarla ayrılır, beyaz olmayan her şey kart
        kutu = kutular(ndi.binary_opening(img.min(-1) < 235, iterations=2))
    kutu.sort(key=lambda s: (round(s[0].start / 200), s[1].start))
    assert len(kutu) == 12, f'{dosya}: {len(kutu)} kutu'
    for i, s in enumerate(kutu):
        im = Image.fromarray(img[s].astype(np.uint8)).resize((240, 240), Image.LANCZOS)
        im.save(KOK / 'public' / 'edep' / f'{harf}{i + 1}.webp', quality=82, method=6)
    print(dosya, 'tamam')


if __name__ == '__main__':
    for p in sorted(KAY.glob('bina-*.jpg')):
        bina(p.stem[5:])
    for p in sorted(KAY.glob('ic-*.jpg')):
        ic(p.stem[3:])
    for i, harf in enumerate('abcdefg'):
        ikon(f'ikon-{i + 1}.jpg', harf)
