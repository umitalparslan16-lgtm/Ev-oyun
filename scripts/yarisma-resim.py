#!/usr/bin/env python3
"""Yarışma sahnelerinin arka planları ve jüri portreleri: yeni çizim yok, mahalledeki iç mekân resimlerinden.

model-kaynak/harita/ic-*.jpg → public/yarisma/<id>.webp (sahnenin arkası: kişiler silinir, hafif bulanık) ve juri-*.webp
Yıldızlı gece: parkın geceye boyanmışı (ay, yıldızlar, pencere/fener ışıkları). Gökkuşağı: çiftlik göğünde gökkuşağı.

  python3 scripts/yarisma-resim.py
"""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parent.parent
KAY = KOK / 'model-kaynak' / 'harita'
CIK = KOK / 'public' / 'yarisma'
W, H = 720, 1080
# silinecek kişiler (genişliğin/yüksekliğin oranı: x1, y1, x2, y2) ve yerine konacak benzer parçanın kayması (dx, dy)
SIL = {
    'bahce': [((0.63, 0.27, 0.93, 0.63), (-0.62, 0))],
    'bayram': [((0.08, 0.38, 0.46, 0.72), (0.4, 0.14))],
    'dugun': [((0.07, 0.33, 0.52, 0.58), (0.02, -0.24))],
    'kis': [((0.0, 0.27, 0.25, 0.54), (0.3, 0.17))],
    'park': [((0.12, 0.40, 0.27, 0.55), (0.3, 0.05))],
    'ciftlik': [((0.25, 0.33, 0.45, 0.58), (0.24, 0.04))],
}


def oku(ad):
    return np.asarray(Image.open(KAY / f'ic-{ad}.jpg').convert('RGB').resize((W, H), Image.LANCZOS)).copy()


def sil(im, ad):
    """Kişinin yerine aynı resimden benzer bir parça koy (kenarı yumuşak; sahne arkası zaten bulanık)"""
    im = im.astype(np.float32)
    for (x1, y1, x2, y2), (dx, dy) in SIL.get(ad, []):
        m = np.zeros((H, W), np.float32)
        cv2.ellipse(m, (int((x1 + x2) / 2 * W), int((y1 + y2) / 2 * H)), (int((x2 - x1) / 2 * W), int((y2 - y1) / 2 * H)), 0, 0, 360, 1.0, -1)
        a = cv2.GaussianBlur(m, (0, 0), 12)[..., None]
        kay = cv2.warpAffine(im, np.float32([[1, 0, -dx * W], [0, 1, -dy * H]]), (W, H), borderMode=cv2.BORDER_REFLECT)
        im = im * (1 - a) + kay * a
    return im


def bulanik(im, s):
    return cv2.GaussianBlur(im.astype(np.float32), (0, 0), s)


def isilti(im, x, y, r, renk, guc=1.0):
    """Yumuşak ışık (ekran karışımı)"""
    yy, xx = np.mgrid[0:H, 0:W]
    g = np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r)))[..., None] * guc
    return 255 - (255 - im) * (1 - g * np.array(renk, np.float32) / 255)


def yaz(im, ad, q=80):
    CIK.mkdir(parents=True, exist_ok=True)
    p = CIK / f'{ad}.webp'
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(p, quality=q, method=6)
    print(ad, im.shape[1], im.shape[0], p.stat().st_size // 1024, 'KB')


def canli(im, d=1.15):
    h = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    h[..., 1] = np.clip(h[..., 1] * d, 0, 255)
    return cv2.cvtColor(h.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)


def gece():
    im = sil(oku('park'), 'park')
    gri = im.mean(-1, keepdims=True)
    im = (im * 0.45 + gri * 0.55) / 255
    # gece rengi: koyu lacivertten mora
    t = np.linspace(0, 1, H)[:, None, None]
    ton = np.array([58, 48, 130]) * (1 - t) + np.array([96, 74, 170]) * t
    im = np.power(im, 1.35) * ton * 1.55
    im = bulanik(im, 2.2)
    # gökyüzü: üstte daha koyu, ağaçların arasından görünen açık yerler
    rng = np.random.default_rng(4)
    for _ in range(150):
        x, y = rng.uniform(0, W), rng.uniform(0, H * 0.40) ** 1.0
        r = rng.choice([0.9, 1.3, 2.0], p=[0.6, 0.3, 0.1])
        cv2.circle(im, (int(x), int(y)), int(np.ceil(r)), (255, 246, 214), -1, cv2.LINE_AA)
        if r > 1.6:
            im = isilti(im, x, y, 7, (255, 240, 200), 0.5)
    # hilal
    ay = np.zeros((H, W), np.float32)
    cv2.circle(ay, (360, 150), 62, 1.0, -1, cv2.LINE_AA)
    cv2.circle(ay, (392, 134), 54, 0.0, -1, cv2.LINE_AA)
    im = isilti(im, 345, 160, 120, (255, 226, 150), 0.55)
    ay = cv2.GaussianBlur(ay, (0, 0), 1.2)[..., None]
    im = im * (1 - ay) + np.array([255, 233, 160], np.float32) * ay
    # asılı fenerler (iki yanda ipte)
    for x, y in [(120, 330), (215, 372), (505, 372), (600, 330)]:
        cv2.line(im, (x, y - 62), (x, y - 16), (120, 96, 170), 2, cv2.LINE_AA)
        im = isilti(im, x, y, 46, (255, 190, 90), 0.75)
        cv2.ellipse(im, (x, y), (15, 19), 0, 0, 360, (255, 214, 130), -1, cv2.LINE_AA)
        cv2.ellipse(im, (x, y - 18), (8, 4), 0, 0, 360, (150, 98, 60), -1, cv2.LINE_AA)
        cv2.ellipse(im, (x, y + 18), (8, 4), 0, 0, 360, (150, 98, 60), -1, cv2.LINE_AA)
    pts = np.array([[40, 250], [120, 268], [215, 310], [360, 326], [505, 310], [600, 268], [680, 250]], np.int32)
    cv2.polylines(im, [pts], False, (120, 96, 170), 2, cv2.LINE_AA)
    return im


def gokkusagi():
    im = bulanik(canli(sil(oku('ciftlik'), 'ciftlik'), 1.2), 2.2)
    renk = [(255, 105, 120), (255, 160, 80), (255, 220, 90), (120, 215, 130), (100, 185, 250), (160, 130, 240)]
    kat = np.zeros((H, W, 3), np.float32)
    al = np.zeros((H, W), np.float32)
    for i, c in enumerate(renk):
        r = 372 - i * 21
        cv2.ellipse(kat, (360, 440), (r, r), 0, 180, 360, c, 23, cv2.LINE_AA)
        cv2.ellipse(al, (360, 440), (r, r), 0, 180, 360, 1.0, 23, cv2.LINE_AA)
    # aşağıda silinir, ahırın arkasında kalmış gibi hafif
    al *= np.clip((330 - np.arange(H)) / 130, 0, 1)[:, None] * 0.82
    al = cv2.GaussianBlur(al, (0, 0), 2)[..., None]
    kat = cv2.GaussianBlur(kat, (0, 0), 1.5)
    return im * (1 - al) + kat * al


def portre(ad, kaynak, x, y, r, taban):
    im = Image.open(KAY / f'ic-{kaynak}.jpg').convert('RGB')
    f = im.width / taban
    im = im.crop([round(v * f) for v in (x - r, y - r, x + r, y + r)]).resize((240, 240), Image.LANCZOS)
    im.save(CIK / f'juri-{ad}.webp', quality=86, method=6)


if __name__ == '__main__':
    yaz(bulanik(canli(sil(oku('bahce'), 'bahce')), 2.2), 'bahar')
    yaz(bulanik(canli(sil(oku('bayram'), 'bayram')), 2.2), 'bayram')
    yaz(gece(), 'gece')
    yaz(gokkusagi(), 'gokkusagi')
    yaz(bulanik(canli(sil(oku('kis'), 'kis')), 2.0), 'kis')
    yaz(bulanik(canli(sil(oku('dugun'), 'dugun')), 2.0), 'dugun')
    portre('nine', 'nine', 97, 250, 27, 420)
    portre('ogretmen', 'kermes', 290, 162, 24, 330)
    portre('gelin', 'kina', 325, 207, 25, 420)
