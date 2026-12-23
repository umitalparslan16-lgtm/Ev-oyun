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
    # üst ve alt kenar yumuşak: altındaki çevre resmi (cevre) 64 birim bindiği için kesik ağaç çizgisi görünmez
    y = np.arange(1600)
    a = np.clip(np.minimum(y, 1599 - y) / 84, 0, 1)
    a = (a * a * (3 - 2 * a) * 255).astype(np.uint8)
    im.putalpha(Image.fromarray(np.repeat(a[:, None], 2400, 1)))
    im.save(KOK / 'public' / 'harita' / 'zemin.webp', quality=76, method=6)
    print('zemin', (KOK / 'public' / 'harita' / 'zemin.webp').stat().st_size // 1024, 'KB')



def cevre():
    """Mahallenin çevresi (uzaktan bakınca üstte ve altta görünür): aynı zemin, arsaları ağaçlı. Mahalleye 936 birim kaydırılarak
    eklenir (sokak deseninin 4 tekrarı), bu yüzden sokaklar birleşir. Yerler src/mahalle.ts ile aynı (1500x1000)."""
    import random
    r = random.Random(7)
    im = Image.open(KAY / 'zemin.jpg').convert('RGB').resize((1500, 1000), Image.LANCZOS).convert('RGBA')
    agac = {a: Image.open(KOK / 'public' / 'harita' / f'e-{a}.webp').convert('RGBA') for a in ('agac', 'kiraz', 'selvi', 'mor-agac', 'cali', 'tarh')}
    en = {'agac': 82, 'kiraz': 84, 'selvi': 42, 'mor-agac': 80, 'cali': 50, 'tarh': 58}
    # 936 aşağı kaydırılmış kafes: merkezler (170 + 232c, 200 + 117r - 936)
    dik = []
    for c in range(-1, 7):
        for s in range(-3, 14):
            y = 200 + 117 * s - 936
            if (c + s) % 2 or not (190 <= y <= 905):
                continue
            x = 170 + 232 * c
            tur = r.choice(['kiraz', 'mor-agac', 'agac', 'agac', 'karisik'])
            for dx, dy in [(0, -48), (-74, -8), (70, -12), (-6, 12), (-40, 40), (44, 38)]:
                a = tur if tur != 'karisik' else r.choice(['kiraz', 'mor-agac', 'agac', 'selvi'])
                if dy > 30:
                    a = r.choice(['cali', 'tarh', 'cali'])
                elif r.random() < 0.18:
                    a = 'selvi'
                dik.append((y + dy + r.randint(-6, 6), x + dx + r.randint(-9, 9), a, r.uniform(0.88, 1.15)))
    kat = Image.new('RGBA', (1900, 1400))  # kenardan taşan ağaçlar için paylı
    for y, x, a, o in sorted(dik):
        w = round(en[a] * o)
        t = agac[a].resize((w, round(agac[a].height * w / agac[a].width)), Image.LANCZOS)
        kat.alpha_composite(t, (round(x - w / 2) + 200, round(y - t.height) + 200))
    im.alpha_composite(kat.crop((200, 200, 1700, 1200)))
    im.convert('RGB').resize((1350, 900), Image.LANCZOS).save(KOK / 'public' / 'harita' / 'cevre.webp', quality=72, method=6)
    print('cevre', (KOK / 'public' / 'harita' / 'cevre.webp').stat().st_size // 1024, 'KB')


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
    cevre()
    for p in sorted(KAY.glob('ic-*.jpg')):
        ic(p.stem[3:])
    for i, harf in enumerate('abcdefghij'):
        ikon(f'ikon-{i + 1}.jpg', harf)
