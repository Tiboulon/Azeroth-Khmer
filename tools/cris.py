#!/usr/bin/env python3
"""Sons du cri de ralliement (champs de bataille), calculés une fois pour toutes :  python tools/cris.py
- audio/fx/tambours-A.mp3 et -H.mp3 : le rassemblement avant le cri (roulement et boucliers pour l'Alliance, grands tambours pour la Horde) ;
- audio/fx/cri-<id>.mp3 : le cri repris par toute la troupe, à partir des deux voix khmères du cri (data/wow/bastion4.json).
À relancer si un cri change ou si sa voix est refaite (« s », dans bastion4.json : la durée des mots, voix masculine puis féminine). Demande numpy, scipy et ffmpeg."""
import json, os, subprocess, sys
import numpy as np
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
rng = np.random.default_rng(7)
bp = lambda x, a, b, n=2: signal.sosfilt(signal.butter(n, [a / (SR / 2), b / (SR / 2)], 'band', output='sos'), x)
hp = lambda x, f, n=2: signal.sosfilt(signal.butter(n, f / (SR / 2), 'high', output='sos'), x)
lp = lambda x, f, n=2: signal.sosfilt(signal.butter(n, f / (SR / 2), 'low', output='sos'), x)


def add(buf, x, t, k=1.0):
    i = int(max(0, t) * SR); n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += x[:n] * k


# Une peau tendue : ses modes de vibration (non harmoniques), la hauteur qui retombe après le coup, le claquement de la mailloche
MODES = [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.5, 4.06]


def drum(f0, tau, hard=1.0, snare=0.0):
    n = int(tau * 7 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    glide = np.cumsum(1 + .09 * np.exp(-t / .028)) / SR
    for i, r in enumerate(MODES):
        a = [1, .85, .6, .42, .4, .28, .26, .2, .14][i] * (1 if i < 2 else hard) * rng.uniform(.8, 1.2)
        x += a * np.sin(2 * np.pi * f0 * r * glide + rng.uniform(0, .5)) * np.exp(-t / (tau / r ** 1.15))
    w = rng.standard_normal(n)
    x += 1.5 * hard * bp(w, 260, 1300) * np.exp(-t / .020) + .5 * hard * hp(w, 2400) * np.exp(-t / .0045)
    if snare:
        x += snare * bp(rng.standard_normal(n), 1400, 7500) * np.exp(-t / .055)
    x *= 1 - np.exp(-t / .0011)
    return x


# Un pommeau d'épée sur un bouclier : du bois cerclé de fer
def shield():
    n = int(.5 * SR); t = np.arange(n) / SR; x = np.zeros(n); d = rng.uniform(.92, 1.09)
    for f, a, tau in [(310, 1, .05), (520, .8, .045), (905, .6, .05), (1480, .34, .09), (2230, .22, .13), (3170, .15, .15), (4260, .08, .12)]:
        x += a * np.sin(2 * np.pi * f * d * rng.uniform(.985, 1.015) * t + rng.uniform(0, 6)) * np.exp(-t / tau)
    return x + 1.1 * bp(rng.standard_normal(n), 500, 3800) * np.exp(-t / .009)


# Un pied qui frappe la terre battue
def stomp():
    n = int(.3 * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (58 * t + 40 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .07) + 1.4 * bp(rng.standard_normal(n), 120, 620) * np.exp(-t / .035)


def many(make, k, t, buf, spread, vol):
    for _ in range(k):
        add(buf, make(), t + abs(rng.normal(0, spread)), vol * rng.uniform(.7, 1.15) / k ** .6)


# La cour du fort : quelques échos sur les murs, puis une queue qui s'assombrit
def room(x, rt=1.1, wet=.26, tail=1.3):
    n = int(rt * 1.2 * SR); t = np.arange(n) / SR; ir = rng.standard_normal(n) * np.exp(-6.9 * t / rt)
    ir = .55 * lp(ir, 1900) + .45 * lp(ir, 5200) * np.exp(-t / .16); ir[:int(.018 * SR)] = 0
    for d, a in [(.021, .9), (.034, -.7), (.052, .55), (.079, -.4)]:
        ir[int(d * SR)] += a * 6
    ir /= np.sqrt((ir ** 2).sum()); x = np.concatenate([x, np.zeros(int(tail * SR))])
    w = signal.fftconvolve(x, ir)[:len(x)]
    return x + wet * w * np.sqrt((x ** 2).mean() / ((w ** 2).mean() + 1e-12)) * 1.6


# Chaleur : une légère saturation, qui donne des harmoniques audibles sur un petit haut-parleur
def warm(x, k=1.7):
    x = x / (np.abs(x).max() + 1e-9); return np.tanh(k * x) / np.tanh(k)


def save(x, name, peak=.89):
    x = hp(x, 42); x = x / np.abs(x).max() * peak; e = np.where(np.abs(x) > .0012)[0][-1] + 1; x = x[:e]; f = min(len(x), int(.25 * SR)); x[-f:] *= np.linspace(1, 0, f)
    p = os.path.join(ROOT, 'audio/fx', name); os.makedirs(os.path.dirname(p), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', p], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{name:18s} {len(x) / SR:.2f} s  {os.path.getsize(p) // 1024} Ko')


def drums(side):
    b = np.zeros(int(1.9 * SR))
    if side == 'H':   # boum… boum… boum-boum BOUM : quatre grands tambours, la terre qui tremble
        for t, v in [(0, .55), (.36, .68), (.70, .62), (.86, .78)]:
            for f in (76, 92, 141, 214, 292):
                add(b, drum(f * rng.uniform(.98, 1.02), .17 if f < 100 else .13, 1.5), t + abs(rng.normal(0, .006)), v * (.55 if f < 100 else .75))
            many(stomp, 7, t, b, .012, v * 1.5)
        end = 1.04
        for f in (70, 86, 104, 156, 232, 318):
            add(b, drum(f, .34 if f < 110 else .2, 1.7), end + abs(rng.normal(0, .005)), .95 if f < 110 else 1.15)
        many(stomp, 14, end, b, .016, 2.8); many(shield, 9, end, b, .014, 2.0)
    else:             # la caisse claire roule de plus en plus fort, deux coups de tambour, puis tous les boucliers ensemble
        t, i = 0.0, 0
        while t < .94:
            k = (t / .94) ** 2.1; add(b, drum(205 * rng.uniform(.99, 1.01), .07, .9, 1.7), t + rng.uniform(0, .004), (.17 + .80 * k) * (1.12 if i % 2 else .9)); t += .0505; i += 1
        for t, v in [(0, .6), (.48, .75)]:
            for f in (96, 148):
                add(b, drum(f, .13, 1.1), t, v * .8)
            many(shield, 5, t, b, .012, .7)
        end = 1.0
        for f in (78, 104, 156, 233):
            add(b, drum(f, .38 if f < 110 else .22, 1.2, .5 if f > 200 else 0), end + abs(rng.normal(0, .005)), 1.9 if f < 110 else 1.5)
        many(shield, 14, end, b, .013, 4.2); many(stomp, 8, end, b, .014, 1.6)
    save(room(warm(b, 1.25 if side == 'A' else 1.6)), f'tambours-{side}.mp3')


def voice(path):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, dtype=np.float32).astype(float); e = np.where(np.abs(x) > .02 * np.abs(x).max())[0]
    return x[max(0, e[0] - 400):e[-1] + 2600]


def shift(x, semi, speed):   # hauteur et vitesse à part : les voix gardent le même rythme
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'rubberband=pitch={2 ** (semi / 12):.4f}:tempo={speed:.3f}', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(r, dtype=np.float32).astype(float)


def shout(x):   # voix parlée → voix criée : moins de graves, plus de présence, une gorge qui sature
    x = hp(x, 190); x = x + 1.1 * bp(x, 900, 3000); return np.tanh(3.2 * x / np.abs(x).max())


def crowd(cry, M):
    m, f = voice(os.path.join(ROOT, 'audio', M['m|' + cry['km']])), voice(os.path.join(ROOT, 'audio', M['f|' + cry['km']])); f = shift(f, 0, len(f) / len(m)) if abs(len(f) / len(m) - 1) > .03 else f   # la même durée pour tous
    b = np.zeros(len(m) + int(.75 * SR)); cast = [(m, s) for s in (-4.5, -3, -2, -1, 0, 1.2, 2.2)] + [(f, s) for s in (-3.5, -2, -.8, .6, 1.8)]
    for i, (x, s) in enumerate(cast):
        y = shout(shift(x, s + rng.uniform(-.3, .3), rng.uniform(.97, 1.04))); y = lp(y, rng.uniform(4200, 7800)); add(b, y, .10 + abs(rng.normal(0, .026)), rng.uniform(.75, 1.1) * (1 if i < 7 else .8))
    b /= np.abs(b).max(); h = np.zeros_like(b)
    for q in (82, 104, 156):
        add(h, drum(q, .3, 1), .02, .8)
    many(shield, 9, .02, h, .014, 1.1); many(stomp, 9, .02, h, .014, 1.0)
    save(room(warm(1.0 * b + .62 * h / np.abs(h).max(), 1.5), 1.2, .3, 1.1), f'cri-{cry["id"]}.mp3')


if __name__ == '__main__':
    drums('A'); drums('H'); M = json.load(open(os.path.join(ROOT, 'audio/manifest.json'), encoding='utf-8'))
    for c in json.load(open(os.path.join(ROOT, 'data/wow/bastion4.json'), encoding='utf-8'))['cries']['list']:
        key = lambda v: v + '|' + ' '.join(''.join(ch if '\u1780' <= ch <= '\u17ff' or ch.isspace() or ch == '\u200b' else '' for ch in c['km']).split())
        if key('m') not in M or key('f') not in M:
            print('voix absente :', c['id'], key('m') in M, key('f') in M); continue
        crowd({'id': c['id'], 'km': key('m')[2:]}, M)
