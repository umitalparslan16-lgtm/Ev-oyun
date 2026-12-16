"""Seçim balonu için küçük resimler. Eldiven katmanında iki el birbirinden çok uzak (balonda minicik kalıyordu):
iki eli ayrı ayrı kesip yan yana koyar. Kullanım: python3 scripts/onizle.py eldiven-beyaz eldiven-pembe ...
Çıktı public/giysi/onizle/<ad>.webp"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

KOK = Path(__file__).resolve().parent.parent
GIYSI = KOK / 'public' / 'giysi'


def eller(ad):
    im = Image.open(GIYSI / f'{ad}.webp').convert('RGBA')
    a = np.asarray(im)[..., 3] > 20
    lab, n = ndi.label(ndi.binary_dilation(a, iterations=4))
    parca = sorted(ndi.find_objects(lab), key=lambda s: s[1].start)
    boy = sorted(parca, key=lambda s: -(s[0].stop - s[0].start) * (s[1].stop - s[1].start))[:2]
    boy.sort(key=lambda s: s[1].start)
    kes = [im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)) for s in boy]
    ara = 10
    w = sum(k.width for k in kes) + ara * (len(kes) - 1)
    h = max(k.height for k in kes)
    out = Image.new('RGBA', (w, h))
    x = 0
    for k in kes:
        out.alpha_composite(k, (x, (h - k.height) // 2))
        x += k.width + ara
    (GIYSI / 'onizle').mkdir(exist_ok=True)
    out.save(GIYSI / 'onizle' / f'{ad}.webp', quality=88, method=6)
    print(ad, out.size)


for ad in sys.argv[1:]:
    eller(ad)
