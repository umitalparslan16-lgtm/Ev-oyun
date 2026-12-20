#!/usr/bin/env python3
"""Meryem'in kalıbından ve kıyafet çizimlerinden oyunun katmanlarını çıkarır.

Çizimler ElevenLabs'te (Nano Banana 3) kalıbın "yalnız elbiseyi değiştir" düzenlemesiyle üretilir:
kalıp ile düzenlenmiş resim arasındaki fark, o kıyafetin katmanıdır.

  python3 scripts/katman.py govde                # kalıbın arka planını sil → public/giysi/govde.webp
  python3 scripts/katman.py fark <ad> <bolge>    # model-kaynak/uretim/<ad>.jpg − kalıp → public/giysi/<ad>.webp
  python3 scripts/katman.py sac bas-mor bas-pembe ...  # başörtülerinden taşan saçı govde'den ayır → sac.webp
  (sıra: govde, fark'lar, en son sac; govde yeniden çıkarılırsa sac da yeniden çalıştırılmalı)

Bölgeler (kalıbın boyuna göre, y oranı): bas (baş ve omuz), govde (boyundan aşağı), ayak, el (eldiven), elde (çanta,
buket), tam, taki (kolye, broş), ust (bluz, gömlek, kazak), etek.
  --bacaksiz: kısa çizilmiş etekte görünen bacakları atar (altta kalıbın uzun beyaz iç elbisesi görünür).
Hepsi kalıpla aynı tuvalde (1664x2496, 2:3) konumlanır; dosya kırpılmış saklanır, yeri src/giysi-yer.json'da yazar.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

KOK = Path(__file__).resolve().parent.parent
URETIM = KOK / 'model-kaynak' / 'uretim'
CIKTI = KOK / 'public' / 'giysi'
YER = KOK / 'src' / 'giysi-yer.json'  # katmanların tuvaldeki yeri (oyun bunu okur)
KALIP = URETIM / 'kalip.jpg'
ARKA = np.array([217, 217, 217], np.float32)  # #D9D9D9
OLCEK = 0.5  # telefona giden boyut (2K → ~1250 px boy)

BOLGE = {  # y aralığı (kalıbın boyuna oran) ve x aralığı
    'bas': ((0.0, 0.42), (0.0, 1.0)),
    'govde': ((0.17, 0.93), (0.0, 1.0)),
    'ayak': ((0.80, 1.0), (0.0, 1.0)),
    'el': ((0.25, 0.75), (0.0, 1.0)),
    'elde': ((0.25, 0.80), (0.0, 1.0)),  # elde tutulan (çanta, buket): elin teni katmana girmez, eldiven altta görünür
    'tam': ((0.0, 1.0), (0.0, 1.0)),
    'taki': ((0.17, 0.45), (0.0, 1.0)),  # kolye, broş: ince halka; içi (boyun, elbise) doldurulmaz
    'ust': ((0.17, 0.56), (0.0, 1.0)),  # bluz, gömlek, kazak (kalçaya kadar; kalıbın beyaz eteği değişmez)
    'etek': ((0.26, 0.93), (0.0, 1.0)),  # etek (belden aşağı; kalıbın beyaz bluzu değişmez), tül gibi doldurulur
}


def oku(p):
    return np.asarray(Image.open(p).convert('RGB'), np.float32)


def arka_alfa(img, t0=6.0, t1=40.0):
    """Düz gri arka plana uzaklıktan alfa; kenar piksellerinde griyi çıkarır (unpremultiply)."""
    d = np.sqrt(((img - ARKA) ** 2).sum(-1))
    a = np.clip((d - t0) / (t1 - t0), 0, 1)
    # siluet: dolu kısımlar + delikleri; içerideki gri benzeri gölgeler yarı saydam olmasın
    dolu = ndi.binary_fill_holes(ndi.binary_closing(a > 0.5, iterations=2))
    lab, n = ndi.label(dolu)
    if n:
        boy = ndi.sum(dolu, lab, range(1, n + 1))
        dolu = np.isin(lab, [i + 1 for i, s in enumerate(boy) if s > 2000])
    ic = ndi.binary_erosion(dolu, iterations=3)
    a = np.where(ic, 1.0, a)
    a = np.where(ndi.binary_dilation(dolu, iterations=3), a, 0.0)
    renk = img.copy()
    m = (a > 0.02) & (a < 0.999)
    renk[m] = (img[m] - (1 - a[m, None]) * ARKA) / a[m, None]
    return np.clip(renk, 0, 255), a


def hizala(ref, img):
    """img'i ref'e göre (küçük kayma/ölçek) hizalar; ECC ile benzerlik dönüşümü."""
    g1 = cv2.GaussianBlur(cv2.cvtColor(ref.astype(np.uint8), cv2.COLOR_RGB2GRAY), (0, 0), 3)
    g2 = cv2.GaussianBlur(cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_RGB2GRAY), (0, 0), 3)
    k = 0.25
    s1 = cv2.resize(g1, None, fx=k, fy=k).astype(np.float32)
    s2 = cv2.resize(g2, None, fx=k, fy=k).astype(np.float32)
    W = np.eye(2, 3, dtype=np.float32)
    try:
        _, W = cv2.findTransformECC(s1, s2, W, cv2.MOTION_AFFINE,
                                    (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), None, 5)
    except cv2.error:
        return img, None
    W[:, 2] /= k
    h, w = ref.shape[:2]
    out = cv2.warpAffine(img, W, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP,
                         borderMode=cv2.BORDER_CONSTANT, borderValue=ARKA.tolist())
    return out, W


def kaydet(renk, alfa, ad, x0=0, y0=0):
    h, w = alfa.shape
    ys, xs = np.nonzero(alfa > 0.01)
    if len(ys) == 0:
        raise SystemExit(f'{ad}: boş katman')
    y1, y2, x1, x2 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([renk, alfa * 255]).astype(np.uint8)[y1:y2, x1:x2]
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((max(1, round(im.width * OLCEK)), max(1, round(im.height * OLCEK))), Image.LANCZOS)
    CIKTI.mkdir(parents=True, exist_ok=True)
    im.save(CIKTI / f'{ad}.webp', quality=88, method=6)
    yer = {'x': float(x0 + x1) / KW, 'y': float(y0 + y1) / KH, 'w': float(x2 - x1) / KW, 'h': float(y2 - y1) / KH}
    yerler = json.loads(YER.read_text()) if YER.exists() else {}
    yerler[ad] = {k: round(v, 5) for k, v in yer.items()}
    YER.write_text(json.dumps(yerler, indent=1, ensure_ascii=False) + '\n')
    print(f'{ad}: {im.width}x{im.height}, {(CIKTI / f"{ad}.webp").stat().st_size // 1024} KB, yer {yerler[ad]}')


def govde():
    img = oku(KALIP)
    renk, a = arka_alfa(img)
    kaydet(renk, a, 'govde')


def sac(baslar):
    """Başörtülerinin hiçbirinin örtmediği saç (topuzun ucu) ayrı katmana: başörtüsü takılınca gizlenir."""
    img = oku(KALIP)
    renk, a = arka_alfa(img)
    yerler = json.loads(YER.read_text())
    ortak = np.ones((KH, KW), bool)
    for ad in baslar:
        y = yerler[ad]
        w, h = round(y['w'] * KW), round(y['h'] * KH)
        x0, y0 = round(y['x'] * KW), round(y['y'] * KH)
        al = np.asarray(Image.open(CIKTI / f'{ad}.webp').convert('RGBA').resize((w, h)))[..., 3] > 80
        m = np.zeros((KH, KW), bool)
        m[y0:y0 + h, x0:x0 + w] = al
        ortak &= ndi.binary_fill_holes(m)
    alt = np.nonzero(ortak.any(1))[0].max()
    r = (a > 0.02) & ~ortak
    r[int(alt * 0.85):] = False
    r = ndi.binary_dilation(r, iterations=2) & (a > 0.02)
    yum = cv2.GaussianBlur(r.astype(np.float32), (0, 0), 1.0)
    kaydet(renk, a * yum, 'sac')
    kaydet(renk, a * (1 - yum), 'govde')


def fark(ad, bolge, esik=22.0, kaynak=None, bacaksiz=False):
    base = oku(KALIP)
    img = oku(URETIM / f'{kaynak or ad}.jpg')
    if img.shape != base.shape:
        img = np.asarray(Image.fromarray(img.astype(np.uint8)).resize((KW, KH), Image.LANCZOS), np.float32)
    img, W = hizala(base, img)
    if W is not None:
        print(f'{ad}: hizalama kayma=({W[0,2]:.1f},{W[1,2]:.1f}) ölçek=({W[0,0]:.4f},{W[1,1]:.4f})')
    # renk farkı (Lab), küçük gürültüye karşı bulanık
    lab1 = cv2.cvtColor(cv2.GaussianBlur(base, (0, 0), 1.2).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
    lab2 = cv2.cvtColor(cv2.GaussianBlur(img, (0, 0), 1.2).astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
    d = np.sqrt(((lab1 - lab2) ** 2).sum(-1))
    m = d > esik
    (ya, yb), (xa, xb) = BOLGE[bolge]
    zon = np.zeros_like(m)
    zon[int(ya * KH):int(yb * KH), int(xa * KW):int(xb * KW)] = True
    m &= zon
    m = ndi.binary_opening(m, iterations=2)
    if bolge == 'el':
        # eldiven: renk eli (ten) andırınca fark düşük kalıyor, parmaklar kalıbın teninden geliyordu (pembe eldiven
        # soluk çıktı). Kalıptaki elin tamamı da katmana girer; eldiven eli bütünüyle örter.
        hsv = np.asarray(Image.fromarray(base.astype(np.uint8)).convert('HSV'), np.float32) / 255
        h = hsv[..., 0]
        el = ((h < 0.12) | (h > 0.95)) & (hsv[..., 1] > 0.15) & (hsv[..., 2] > 0.45)  # ten: turuncu-pembe (mor çizgi değil)
        el = ndi.binary_opening(el, iterations=2)
        el[:int(0.40 * KH)] = False
        el[int(0.62 * KH):] = False
        m |= ndi.binary_dilation(el, iterations=2)
    if bolge == 'taki':
        m = ndi.binary_closing(m, iterations=2)
    else:
        m = ndi.binary_closing(m, iterations=6)
        m = ndi.binary_fill_holes(m)
    lab, n = ndi.label(m)
    if n:
        boy = ndi.sum(m, lab, range(1, n + 1))
        m = np.isin(lab, [i + 1 for i, s in enumerate(boy) if s > 0.15 * boy.max() or s > 3000])
    m = ndi.binary_dilation(m, iterations=3)  # çizgiyi kesmesin
    yumusak = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.5)
    # arka plana taşan yerde griyi çıkar
    renk, a_arka = arka_alfa(img)
    alfa = np.minimum(yumusak, a_arka)
    if bolge == 'ust':
        # bluzun eteğinin altında kalıbın beyaz eteği değişmeden kalır: katmana girerse renkli eteğin üstünde beyaz
        # şerit olur. Her sütunda aşağıdan yukarı çıkılır: etek gibi görünen (kalıpla aynı ya da renksiz beyaz/gri:
        # kıvrım çizgileri biraz kaymış olabilir) yer atılır, ilk renkli pikselde (bluzun etek ucu) durulur.
        kalca, alt = int(0.44 * KH), int(0.60 * KH)
        b_ = img[kalca:alt]
        renksiz = (b_.max(-1) - b_.min(-1) < 26) & (b_.min(-1) > 120)
        etekgibi = (d[kalca:alt] < 25) | renksiz
        h_ = alt - kalca
        # her sütunda en alttan başlayan kesintisiz "etek gibi" bölüm
        ters = etekgibi[::-1]
        uzun = np.where(ters.all(0), h_, np.argmin(ters, axis=0))  # alttan kaç satır etek
        uzun = ndi.median_filter(uzun, size=9)
        sat = np.arange(h_)[:, None]
        sil = sat >= (h_ - uzun)[None, :]
        sil = ndi.binary_dilation(sil, iterations=2)
        yum = 1 - cv2.GaussianBlur(sil.astype(np.float32), (0, 0), 1.0)
        alfa[kalca:alt] = np.minimum(alfa[kalca:alt], yum)
        alfa[alt:] = 0
    if bolge in ('govde', 'etek'):
        # tül etek: dış çizgiyle gövde arasındaki saydam kalan yer dolsun (yalnız etek hizası; kol altı boşluk kalsın)
        dolu = ndi.binary_fill_holes(ndi.binary_closing(alfa > 0.5, iterations=4))
        dolu[:int(0.40 * KH)] = False
        # etek her satırda dışbükey: ellerin altından itibaren en sol ile en sağ arası
        kat = alfa > 0.5
        for yy in range(int(0.47 * KH), KH):
            xs = np.nonzero(kat[yy])[0]
            if len(xs) > 1:
                dolu[yy, xs[0]:xs[-1] + 1] = True
        # kalıptaki eller (ten rengi) ve gri arka plan kolla etek arasında: oraya dokunma
        hsv = np.asarray(Image.fromarray(base.astype(np.uint8)).convert('HSV'), np.float32) / 255
        ten = (hsv[..., 1] > 0.12) & (np.sqrt(((base - ARKA) ** 2).sum(-1)) > 12)
        dolu &= ~ndi.binary_dilation(ten, iterations=4)
        # düzenlenmiş resimde hâlâ arka plan griyse (kolla etek arası) doldurma
        gri = cv2.GaussianBlur(np.sqrt(((img - ARKA) ** 2).sum(-1)), (0, 0), 2) < 9
        gri = ndi.binary_opening(gri, iterations=2) & (alfa < 0.5)
        # yalnız büyük gri alanlar boşluktur; beyaz tülün griye yakın küçük gölgeleri delik olmasın (beyaz elbise)
        gl, gn = ndi.label(gri)
        if gn:
            gb = ndi.sum(gri, gl, range(1, gn + 1))
            gri = np.isin(gl, [i + 1 for i, v in enumerate(gb) if v > 4000])
        dolu &= ~gri
        dolu = ndi.binary_erosion(dolu, iterations=1)
        renk = np.where(dolu[..., None], img, renk)
        alfa = np.where(dolu, 1.0, alfa)
        if bacaksiz:
            # etek kısa çizildiyse görünen bacaklar katmana girmesin: altta kalıbın uzun beyaz iç elbisesi görünür
            hsv2 = np.asarray(Image.fromarray(img.astype(np.uint8)).convert('HSV'), np.float32) / 255
            h2 = hsv2[..., 0]
            bacak = ((h2 < 0.12) | (h2 > 0.95)) & (hsv2[..., 1] > 0.12) & (hsv2[..., 2] > 0.45)
            bacak[:int(0.75 * KH)] = False
            bacak = ndi.binary_dilation(ndi.binary_opening(bacak, iterations=2), iterations=3)
            alfa = np.where(bacak, 0.0, alfa)
    kaydet(renk, alfa, ad)


KW = KH = 0
if __name__ == '__main__':
    k = Image.open(KALIP)
    KW, KH = k.size
    komut = sys.argv[1]
    if komut == 'govde':
        govde()
    elif komut == 'sac':
        sac(sys.argv[2:])
    elif komut == 'fark':
        ek = [x for x in sys.argv[4:] if not x.startswith('--')]
        fark(sys.argv[2], sys.argv[3], *(float(x) for x in ek[:1]), bacaksiz='--bacaksiz' in sys.argv)
    else:
        raise SystemExit(__doc__)
