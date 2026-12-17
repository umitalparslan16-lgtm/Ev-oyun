#!/usr/bin/env python3
"""Konuşma kayıtlarını cümlelere böler: model-kaynak/konusma/<parti>.mp3 → public/konusma/<id>.mp3

Her parti ElevenLabs'te tek seferde, cümleler arasına <break time="2.5s" /> konarak üretildi (data/konusma.json'daki
sırayla; hangi partide hangi cümleler olduğu model-kaynak/konusma/parti.json'da). Uzun sessizlikler cümle sınırıdır;
sınır sayısı cümle sayısını tutmazsa betik durur.

  python3 scripts/konusma-kes.py
"""
import json
import subprocess
from pathlib import Path

import numpy as np

KOK = Path(__file__).resolve().parent.parent
KAY = KOK / 'model-kaynak' / 'konusma'
CIK = KOK / 'public' / 'konusma'
SR = 22050
# Ara sessizliğe hışırtı karışmış partiler: bu aralıklar (sn) bölmeden önce susturulur (17 Aralık 2026, satıcının
# ilk cümlesinden sonra ~2.4 sn'lik hafif uğultu vardı; kelime zamanlarına göre o arada konuşma yok).
SUSTUR = {'satici': [(3.45, 5.95)]}


def oku(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()


def bol(x, n):
    pen = int(0.02 * SR)
    e = np.sqrt(np.convolve(x ** 2, np.ones(pen) / pen, 'same'))
    ses = e > 0.01
    # sesli bölgeler; araları 1.6 sn'den uzun olanlar sınır
    idx = np.nonzero(ses)[0]
    if len(idx) == 0:
        raise SystemExit('ses yok')
    bas, son = [idx[0]], []
    for a, b in zip(idx[:-1], idx[1:]):
        if b - a > 1.6 * SR:
            son.append(a)
            bas.append(b)
    son.append(idx[-1])
    if len(bas) != n:
        raise SystemExit(f'{n} cümle bekleniyordu, {len(bas)} parça bulundu')
    pay = int(0.08 * SR)
    return [(max(0, s - pay), min(len(x), t + int(0.15 * SR))) for s, t in zip(bas, son)]


def yaz(x, ad):
    CIK.mkdir(parents=True, exist_ok=True)
    kenar = int(0.03 * SR)
    x = x.copy()
    x[:kenar] *= np.linspace(0, 1, kenar)
    x[-kenar:] *= np.linspace(1, 0, kenar)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '22050', '-ac', '1', '-b:a', '48k', str(CIK / f'{ad}.mp3')],
                   input=x.astype(np.float32).tobytes(), check=True)


if __name__ == '__main__':
    parti = json.loads((KAY / 'parti.json').read_text())
    toplam = 0
    for p, adlar in parti.items():
        x = oku(KAY / f'{p}.mp3')
        for t0, t1 in SUSTUR.get(p, []):
            x[int(t0 * SR):int(t1 * SR)] = 0
        for ad, (a, b) in zip(adlar, bol(x, len(adlar))):
            yaz(x[a:b], ad)
            toplam += (CIK / f'{ad}.mp3').stat().st_size
        print(p, len(adlar), 'cümle')
    print('toplam', toplam // 1024, 'KB')
