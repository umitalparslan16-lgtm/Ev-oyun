#!/usr/bin/env python3
"""Harita ve durak resimlerini oyuna hazırlar (kaynak: model-kaynak/harita/, ElevenLabs Nano Banana 3).

  python3 scripts/harita-resim.py

- bina-<ad>.jpg: gri (#D9D9D9) arka plan silinir, kırpılır → public/harita/<ad>.webp (480 px)
- ic-<ad>.jpg: iç mekân → public/ic/<ad>.webp (832x1248)
- ikon-1..10.jpg: 3x4 edep resimleri (mor çerçeveli) → public/edep/a1..a12, b, c, ... j (240 px)
- bina-esya.jpg: 4x3 sokak eşyası (ağaç, lamba, bank…) → public/harita/e-<ad>.webp (260 px boy en çok)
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


def delik(rgba, en_az):
    """İçeride kalan arka plan grisi (dalların, bankın arası) de saydam olsun: nötr gri ve yeterince büyük lekeler"""
    c, al = rgba[..., :3].astype(np.float32), rgba[..., 3].astype(np.float32)
    zemin = (np.abs(c - 221).max(-1) < 9) & (np.ptp(c, axis=-1) < 5) & (al > 200)
    zemin = ndi.binary_opening(zemin, iterations=1)
    lab, n = ndi.label(zemin)
    if n:
        boy = ndi.sum(zemin, lab, range(1, n + 1))
        m = np.isin(lab, [i + 1 for i, v in enumerate(boy) if v > en_az])
        al = al * (1 - np.clip(ndi.gaussian_filter(ndi.binary_dilation(m, iterations=2).astype(np.float32), 0.8), 0, 1))
    return np.dstack([c, al]).astype(np.uint8)


# İçinde arka plan grisi kalan resimler (yalnız bunlarda temizlenir: taş ve kar da griye yakın)
DELIKLI = {'koru', 'kermes', 'golet', 'bayram', 'iftar', 'park', 'ev', 'meydan', 'bahce', 'ciftlik'}


def bina(ad):
    img = np.asarray(Image.open(KAY / f'bina-{ad}.jpg').convert('RGB'), np.float32)
    renk, a = katman.arka_alfa(img, 5.0, 30.0)
    ys, xs = np.nonzero(a > 0.02)
    y1, y2, x1, x2 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([renk, a * 255]).astype(np.uint8)[y1:y2, x1:x2]
    if ad in DELIKLI:
        rgba = delik(rgba, 60)
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((480, round(im.height * 480 / im.width)), Image.LANCZOS)
    im.save(KOK / 'public' / 'harita' / f'{ad}.webp', quality=86, method=6)
    print(ad, im.size, (KOK / 'public' / 'harita' / f'{ad}.webp').stat().st_size // 1024, 'KB')


def zemin():
    im = Image.open(KAY / 'zemin.jpg').convert('RGB').resize((2400, 1600), Image.LANCZOS)
    im.save(KOK / 'public' / 'harita' / 'zemin.webp', quality=76, method=6)
    print('zemin', (KOK / 'public' / 'harita' / 'zemin.webp').stat().st_size // 1024, 'KB')


ESYA = ['agac', 'kiraz', 'selvi', 'mor-agac', 'lamba', 'bank', 'cali', 'cicek-araba', 'bisiklet', 'kedi', 'bufe', 'tarh']


def esyalar():
    img = np.asarray(Image.open(KAY / 'bina-esya.jpg').convert('RGB'), np.float32)
    renk, a = katman.arka_alfa(img, 5.0, 30.0)
    H, W = a.shape
    # her eşya ayrı bir parça; hücresi ağırlık merkezinden bulunur (ağaç kökleri alt satıra taşıyor)
    lab, n = ndi.label(a > 0.3, np.ones((3, 3)))
    boy = ndi.sum(a > 0.3, lab, range(1, n + 1))
    orta = ndi.center_of_mass(a > 0.3, lab, range(1, n + 1))
    hucre = {}
    for j, (v, (cy, cx)) in enumerate(zip(boy, orta)):
        if v > 200:
            hucre.setdefault(min(2, int(cy * 3 / H)) * 4 + min(3, int(cx * 4 / W)), []).append(j + 1)
    for i, ad in enumerate(ESYA):
        b = a * ndi.binary_dilation(np.isin(lab, hucre[i]), iterations=2)
        ys, xs = np.nonzero(b > 0.05)
        yy, xx = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)
        rgba = np.dstack([renk, b * 255])[yy, xx]
        im = Image.fromarray(delik(rgba, 40), 'RGBA')
        im.thumbnail((200, 260), Image.LANCZOS)
        im.save(KOK / 'public' / 'harita' / f'e-{ad}.webp', quality=86, method=6)
        print('eşya', ad, im.size)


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
        if p.stem != 'bina-esya':
            bina(p.stem[5:])
    esyalar()
    zemin()
    for p in sorted(KAY.glob('ic-*.jpg')):
        ic(p.stem[3:])
    for i, harf in enumerate('abcdefghij'):
        ikon(f'ikon-{i + 1}.jpg', harf)
