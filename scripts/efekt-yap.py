#!/usr/bin/env python3
"""Yarışmanın kısa sesleri kodla (ElevenLabs kredisi harcamadan): trampet, fanfar, flaş → public/ses/*.mp3

  python3 scripts/efekt-yap.py
"""
import subprocess
from pathlib import Path

import numpy as np

SR = 44100
CIK = Path(__file__).resolve().parent.parent / 'public' / 'ses'
rng = np.random.default_rng(7)


def sure(s):
    return np.arange(int(s * SR)) / SR


def suz(x, alt, ust):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X = np.fft.rfft(x)
    X *= 1 / (1 + (f / ust) ** 4) * (1 - 1 / (1 + (f / alt) ** 4))
    return np.fft.irfft(X, len(x))


def ekle(b, x, t):
    i = int(t * SR)
    n = min(len(x), len(b) - i)
    b[i:i + n] += x[:n]


def yaz(ad, x, lufs):
    x = x / np.abs(x).max() * 0.9
    p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-af', f'loudnorm=I={lufs}:TP=-1.5:LRA=20', '-ar', str(SR), '-b:a', '96k', str(CIK / f'{ad}.mp3')], input=x.astype(np.float32).tobytes())
    p.check_returncode()
    print(ad, round(len(x) / SR, 2), 'sn', (CIK / f'{ad}.mp3').stat().st_size // 1024, 'KB')


def trampet():
    b = np.zeros(int(2.9 * SR))
    t = 0.0
    while t < 2.2:
        g = 0.22 + 0.78 * (t / 2.2) ** 1.6
        s = sure(0.12)
        vur = suz(rng.normal(size=len(s)), 700, 6500) * np.exp(-s * 42) + 0.6 * np.sin(2 * np.pi * 185 * s) * np.exp(-s * 38)
        ekle(b, vur * g * rng.uniform(0.85, 1.0), t)
        t += 1 / 21 * rng.uniform(0.94, 1.06)
    s = sure(0.6)
    ekle(b, 1.7 * (np.sin(2 * np.pi * (95 * s + 12 * np.exp(-s * 20))) * np.exp(-s * 9)), 2.24)
    ekle(b, 0.9 * suz(rng.normal(size=len(s)), 3500, 12000) * np.exp(-s * 7), 2.24)
    return b


def boru(f, s, g=1.0):
    t = sure(s)
    tit = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t * 4 - 0.6, 0, 1)
    faz = 2 * np.pi * np.cumsum(f * tit) / SR
    x = sum(np.sin(faz * k) / k ** 1.35 * np.exp(-((k - 1) * 0.25) * (1 + 1.5 * np.exp(-t * 18))) for k in range(1, 9))
    zarf = np.minimum(1, t / 0.025) * np.minimum(1, (s - t) / 0.09)
    return g * x * zarf


def fanfar():
    b = np.zeros(int(2.5 * SR))
    C, E, G, C2, E2 = 523.25, 659.25, 783.99, 1046.5, 1318.5
    for f, t, s in [(G, 0, .15), (G, .17, .15), (G, .34, .15), (C2, .51, .42), (G, .97, .2), (C2, 1.19, 1.1)]:
        ekle(b, boru(f, s), t)
        ekle(b, boru(f / 2, s, 0.5), t)
    for f in (C, E, G):
        ekle(b, boru(f, 1.1, 0.42), 1.19)
    ekle(b, boru(E2, 1.1, 0.35), 1.19)
    # ışıltı: küçük çanlar
    for i, f in enumerate([2093, 2637, 3136, 4186]):
        s = sure(0.7)
        ekle(b, 0.32 * np.sin(2 * np.pi * f * s) * np.exp(-s * 6), 1.25 + i * 0.09)
    return b


def flas():
    b = np.zeros(int(0.75 * SR))
    for t, g in [(0, 1.0), (0.085, 0.7)]:
        s = sure(0.05)
        ekle(b, g * suz(rng.normal(size=len(s)), 1200, 8000) * np.exp(-s * 95), t)
    s = sure(0.55)
    ekle(b, 0.10 * np.sin(2 * np.pi * np.cumsum(3000 + 3800 * s) / SR) * np.exp(-s * 6), 0.12)
    return b


yaz('trampet', trampet(), -20)
yaz('fanfar', fanfar(), -19)
yaz('flas', flas(), -20)
