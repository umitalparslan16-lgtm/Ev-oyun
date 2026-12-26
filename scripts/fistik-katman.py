#!/usr/bin/env python3
"""Fıstık'ın katmanları ve yarışma ödülleri: yeni çizim yok, eldeki resimlerden (26 Aralık 2026; ElevenLabs kredisi az).

Fıstık'ın kalıbı Meryem'inkiyle hizalı (çenenin altı aynı, yüz çizgileri de aynı yerde):
  f-govde      kalıbın kendisi (saç kuyrukları dahil)
  f-govde-bas  başörtüsü takılınca: gövde, yalnız çenenin altı (kıvırcık kuyruklar örtünün dışına taşmasın)
  f-yuz        başörtülerinin üstüne konan yüz: yeşil gözler, çiller, gülüş, kızıl kaş (örtü katmanı Meryem'in yüzünü içerir)
  f-kirp       kapalı gözler (Meryem'in göz kırpma çiziminden)
  f-mahcup     mahcup gülümseme (Meryem'in ağzı)
  m-sevinc     Meryem'in sevinci (Fıstık'ın açık ağzı)
  ayakkabi-karisik-*  iki ayağa iki ayrı ayakkabı
Ödüller: var olan eşyaların yeniden renklendirilmişi (yarı boy katmanlardan).

  python3 scripts/fistik-katman.py
"""
import json

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

import katman as K

K.KW, K.KH = Image.open(K.KALIP).size
KW, KH = K.KW, K.KH
M = K.oku(K.KALIP)
F = K.oku(K.URETIM / 'fistik-kalip.jpg')
KIRP = K.hizala(M, K.oku(K.URETIM / 'goz-kirp.jpg'))[0]
ORTU = K.hizala(M, K.oku(K.URETIM / 'bas-mor.jpg'))[0]


def elips(l, yum=7):
    """Yumuşak kenarlı elipslerin birleşimi: (cx, cy, rx, ry) kalıp pikseli"""
    m = np.zeros((KH, KW), np.float32)
    for cx, cy, rx, ry in l:
        cv2.ellipse(m, (int(cx), int(cy)), (int(rx), int(ry)), 0, 0, 360, 1.0, -1)
    return cv2.GaussianBlur(m, (0, 0), yum)


GOZ = [(683, 414, 786, 510), (870, 414, 973, 510)]  # kutu: x1, y1, x2, y2 (üst kirpikler de içinde)
AGIZ = [(828, 577, 68, 42)]


def ten_esle(img, hedef, m):
    """Yama kenarında ten tonu tutsun: maskenin kenar halkasındaki ortalama farkı ekle"""
    halka = (m > 0.05) & (m < 0.35)
    parlak = halka & (img.min(-1) > 170) & (hedef.min(-1) > 170)
    return np.clip(img + (np.median(hedef[parlak], 0) - np.median(img[parlak], 0)), 0, 255)


def yuz_katmanlari():
    renk, a = K.arka_alfa(F)
    K.kaydet(renk, a, 'f-govde')
    # çenenin altı: boyun ve elbise (y > 0.27); kuyruklar bunun üstünde ve yanda biter
    alt = np.clip((np.arange(KH) - 700) / 10, 0, 1)[:, None]
    K.kaydet(renk, a * alt, 'f-govde-bas')

    # yüz: göz + yanak + burun + ağız Fıstık'tan. Kâkül alnı örttüğü için kaşlar örtülü Meryem'den, kızıla boyanır
    ic = elips([(732, 480, 60, 62), (924, 480, 60, 62), (828, 515, 122, 55), (828, 560, 96, 62)], 7)
    # kâkül ve yandaki lüleler (kızıl, doygun) yamaya girmesin
    hsv = cv2.cvtColor(F.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    sac = (hsv[..., 0] < 16) & (hsv[..., 1] > 118)
    sac[KH * 21 // 100:, 740:916] = False  # ağız içi kızıl sayılmasın
    sac = ndi.binary_dilation(ndi.binary_opening(sac, iterations=2), iterations=5)
    lab, n = ndi.label(sac)
    if n:
        boy = ndi.sum(sac, lab, range(1, n + 1))
        sac = np.isin(lab, [i + 1 for i, v in enumerate(boy) if v > 1500])
    ic = np.minimum(ic, 1 - cv2.GaussianBlur(sac.astype(np.float32), (0, 0), 3))
    y = ten_esle(F, ORTU, ic)
    kas = elips([(738, 384, 46, 13), (918, 384, 46, 13)], 3)
    g = cv2.GaussianBlur(ORTU, (0, 0), 0.8).min(-1)
    kas = kas * np.clip((165 - g) / 40, 0, 1)  # yalnız koyu kaş çizgisi
    kasrenk = np.tile(np.array([150, 66, 30], np.float32), (KH, KW, 1))
    al = np.maximum(ic, kas)
    renk = np.where((kas > ic)[..., None], kasrenk, y)
    K.kaydet(renk, al, 'f-yuz')

    # göz kırpma: önce açık göz silinir (çevredeki tenle doldurulur; kâkülün ucu kalır), üstüne Meryem'in kapalı gözü
    kutu = np.zeros((KH, KW), bool)
    for x1, y1, x2, y2 in GOZ:
        kutu[y1:y2, x1:x2] = True
    tenrenk = np.median(F[425:470, 812:844].reshape(-1, 3), 0)
    kakul = (hsv[..., 0] < 16) & (hsv[..., 1] > 118) & (hsv[..., 2] > 140)
    kakul = ndi.binary_dilation(ndi.binary_opening(kakul, iterations=3), iterations=2)
    goz = kutu & ~kakul & (np.sqrt(((F - tenrenk) ** 2).sum(-1)) > 26)
    sil = ndi.binary_dilation(ndi.binary_closing(goz, iterations=4), iterations=5) & kutu & ~kakul
    ten = np.where(sil[..., None], tenrenk, F).astype(np.float32)
    kapali = elips([(730, 484, 56, 26), (926, 484, 56, 26)], 6)[..., None]
    ten = ten * (1 - kapali) + ten_esle(KIRP, ten, kapali[..., 0]) * kapali
    m = cv2.GaussianBlur((ndi.binary_dilation(sil, iterations=3)).astype(np.float32), (0, 0), 3.5)
    K.kaydet(ten, m, 'f-kirp')
    m = elips(AGIZ, 6)
    K.kaydet(ten_esle(M, F, m), m, 'f-mahcup')
    K.kaydet(ten_esle(F, M, m), m, 'm-sevinc')


def ac(ad):
    y = json.loads(K.YER.read_text())[ad]
    return np.asarray(Image.open(K.CIKTI / f'{ad}.webp').convert('RGBA'), np.float32), y


def yaz(im, ad, y):
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8), 'RGBA').save(K.CIKTI / f'{ad}.webp', quality=88, method=6)
    d = json.loads(K.YER.read_text())
    d[ad] = y
    K.YER.write_text(json.dumps(d, indent=1, ensure_ascii=False) + '\n')
    print(ad, im.shape[1], im.shape[0], (K.CIKTI / f'{ad}.webp').stat().st_size // 1024, 'KB')


def karisik(ad, sol, sag):
    """Sol yarısı bir ayakkabı, sağ yarısı öbürü"""
    t = np.zeros((KH // 2, KW // 2, 4), np.float32)
    orta = round(0.4965 * KW / 2)
    for a, dil in ((sol, slice(None, orta)), (sag, slice(orta, None))):
        im, y = ac(a)
        x0, y0 = round(y['x'] * KW / 2), round(y['y'] * KH / 2)
        k = np.zeros_like(t)
        k[y0:y0 + im.shape[0], x0:x0 + im.shape[1]] = im
        t[:, dil] = k[:, dil]
    ys, xs = np.nonzero(t[..., 3] > 3)
    a, b, c, d = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    yaz(t[a:b, c:d], ad, {'x': round(c * 2 / KW, 5), 'y': round(a * 2 / KH, 5), 'w': round((d - c) * 2 / KW, 5), 'h': round((b - a) * 2 / KH, 5)})


def boya(kaynak, ad, islev, sacsil=False, koru_el=False):
    """sacsil: katmana kenardan girmiş kahverengi saç kalıntısını sil (başka renkte leke gibi durur)"""
    im, y = ac(kaynak)
    hsv = cv2.cvtColor(im[..., :3].astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    if sacsil:
        k = ((hsv[..., 0] < 16) | (hsv[..., 0] > 172)) & (hsv[..., 1] > 75) & (hsv[..., 2] < 165)
        k = ndi.binary_dilation(ndi.binary_opening(k, iterations=1), iterations=2)
        im[..., 3] *= 1 - cv2.GaussianBlur(k.astype(np.float32), (0, 0), 0.7)
    eski = hsv.copy()
    hsv = islev(hsv, im)
    if koru_el:  # buketi tutan parmaklar ten renginde kalsın
        el = (eski[..., 0] > 7) & (eski[..., 0] < 17) & (eski[..., 1] > 45) & (eski[..., 2] > 190)
        el[int(0.38 * el.shape[0]):] = False
        hsv = np.where(ndi.binary_closing(el, iterations=2)[..., None], eski, hsv)
    hsv[..., 0] %= 180
    rgb = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
    yaz(np.dstack([rgb, im[..., 3]]), ad, y)


def ton(h, doy=1.0, par=1.0, koru=None, ek=0):
    """Rengin tonunu h yap (cv ölçeği, 0-180). koru: dokunulmayacak ton aralığı (ör. yeşil yaprak)"""
    def f(hsv, im):
        m = np.ones(hsv.shape[:2], bool)
        if koru:
            m = ~((hsv[..., 0] > koru[0]) & (hsv[..., 0] < koru[1]) & (hsv[..., 1] > 40))
        renkli = hsv.copy()
        renkli[..., 0] = h
        renkli[..., 1] = hsv[..., 1] * doy + ek * (hsv[..., 2] / 255)
        renkli[..., 2] = hsv[..., 2] * par
        return np.where(m[..., None], renkli, hsv)
    return f


def gecis(tonlar, eksen=1, doy=1.0, ek=0):
    """Ton boyunca geçiş (gökkuşağı): eksen 1 soldan sağa, 0 yukarıdan aşağı"""
    def f(hsv, im):
        n = hsv.shape[eksen]
        t = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(tonlar)), tonlar)
        hsv[..., 0] = t[None, :] if eksen == 1 else t[:, None]
        hsv[..., 1] = np.minimum(hsv[..., 1] * doy + ek * (hsv[..., 2] / 255), 235)
        return hsv
    return f


def serp(ad, simge, adet, boy, tohum, ust=0.0):
    """Katmanın üstüne küçük beyaz yıldız / kar tanesi serp (kenardan uzağa)"""
    p = K.CIKTI / f'{ad}.webp'
    im = np.asarray(Image.open(p).convert('RGBA'), np.float32).copy()
    r = np.random.default_rng(tohum)
    uz = ndi.distance_transform_edt(im[..., 3] > 200)
    uz[:int(ust * im.shape[0])] = 0
    kat = np.zeros(im.shape[:2], np.float32)
    dolu = np.zeros(im.shape[:2], bool)
    for _ in range(adet):
        b = boy * r.uniform(0.6, 1.25)
        ys, xs = np.nonzero((uz > b + 1) & ~dolu)
        if not len(ys):
            break
        i = r.integers(len(ys))
        y, x = float(ys[i]), float(xs[i])
        a0 = r.uniform(0, np.pi)
        kol = 3 if simge == 'kar' else 2
        for k in range(kol):
            a = a0 * (simge == 'kar') + k * np.pi / kol
            d = np.array([np.cos(a), np.sin(a)]) * b
            cv2.line(kat, (round((x - d[0]) * 8), round((y - d[1]) * 8)), (round((x + d[0]) * 8), round((y + d[1]) * 8)), 1.0, max(1, round(b / 5)), cv2.LINE_AA, 3)
        cv2.circle(kat, (round(x), round(y)), max(1, round(b / 3.2)), 1.0, -1, cv2.LINE_AA)
        dolu[max(0, int(y - 3.2 * b)):int(y + 3.2 * b), max(0, int(x - 3.2 * b)):int(x + 3.2 * b)] = True
    k = np.clip(kat, 0, 1)[..., None] * 0.92
    im[..., :3] = im[..., :3] * (1 - k) + 255 * k
    Image.fromarray(im.astype(np.uint8), 'RGBA').save(p, quality=88, method=6)


if __name__ == '__main__':
    yuz_katmanlari()
    karisik('ayakkabi-karisik-1', 'ayakkabi-sari', 'ayakkabi-mor')
    karisik('ayakkabi-karisik-2', 'ayakkabi-cizme', 'ayakkabi-kirmizi')
    karisik('ayakkabi-karisik-3', 'ayakkabi-bot', 'ayakkabi-pembe')

    # yarışma ödülleri
    boya('gul-sac', 'gul-mor', ton(139, 1.15, 0.97, koru=(30, 90)), sacsil=True)
    boya('buket', 'buket-lila', ton(136, 1.1, 1.0, koru=(18, 90)), koru_el=True)
    boya('tac-gumus', 'tac-gece', gecis([112, 138, 112], ek=80), sacsil=True)
    boya('toka-kelebek', 'toka-gokkusagi', gecis([165, 200, 280, 200, 280, 300, 318, 340], doy=1.2, ek=70), sacsil=True)
    boya('eldiven-mor', 'eldiven-kar', ton(102, 0.8, 1.05, ek=20))
    serp('eldiven-kar', 'kar', 26, 6, 3)
    boya('elbise-nedime', 'elbise-yildiz', gecis([163, 150, 138, 122, 108], eksen=0, doy=1.1, ek=48))
    serp('elbise-yildiz', 'yildiz', 60, 6, 5, ust=0.35)
    # Fıstık'ın hediye ettikleri
    boya('toka-kurdele', 'toka-fistik', ton(42, 1.1, 1.0, ek=30), sacsil=True)
    boya('toka-yildiz', 'toka-turuncu', ton(10, 1.1, 1.0, ek=40))
    boya('toka-kalp', 'toka-deniz', ton(88, 1.2, 1.0, ek=30), sacsil=True)
